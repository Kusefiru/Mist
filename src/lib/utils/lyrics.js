import { getLyrics, getLyricsBySongId } from '$lib/opensubsonic/api';
import { server } from '$lib/stores/server.svelte';

// trackId -> Promise<Lyrics | null>
const lyricsCache = new Map();

export function fetchLyrics(track) {
    if (!lyricsCache.has(track.id)) {
        const promise = loadLyrics(track).catch((error) => {
            console.warn('Could not load lyrics:', error);
            lyricsCache.delete(track.id); // Allow retry
            return null;
        });
        lyricsCache.set(track.id, promise);
    }
    return lyricsCache.get(track.id);
}

function hasInstrumentalTag(texts) {
    // Navidrome returns this on instrumental tracks - might not be standard
    return texts.some((t) => /^\[au:\s*instrumental\]$/i.test((t ?? '').trim()));
}

function fromSynced(structured) {
    const offset = structured.offset ?? 0;
    const lines = structured.line
        .map((l) => ({ start: l.start - offset, text: l.value ?? '' }))
        .sort((a, b) => a.start - b.start);
    return { instrumental: false, synced: true, lines };
}

function fromUnsynced(rawLines) {
    const lines = rawLines.map((text) => ({ start: -1, text: text ?? '' }));
    // Trim trailing blank lines
    while (lines.length > 0 && !lines[lines.length - 1].text.trim()) lines.pop();
    return lines.length > 0 ? { instrumental: false, synced: false, lines } : null;
}

async function loadLyrics(track) {
    // Structured lyrics (synced preferred, then unsynced)
    if (server.supports('songLyrics', 1)) {
        const structured = await getLyricsBySongId(track.id);
        const usable = structured.filter((l) => l.line?.length > 0);
        const best = usable.find((l) => l.synced) ?? usable[0];
        if (best) {
            if (hasInstrumentalTag(best.line.map((l) => l.value))) return { instrumental: true, synced: false, lines: [] };
            return best.synced ? fromSynced(best) : fromUnsynced(best.line.map((l) => l.value));
        }
    }

    // Legacy endpoint (artist + title lookup, plain string)
    const artist = track.artistIds?.[0]?.name || track.displayArtist;
    const legacy = await getLyrics(artist, track.title);
    if (legacy?.value?.trim()) {
        if (hasInstrumentalTag(rawLines)) return { instrumental: true, synced: false, lines: [] };
        return fromUnsynced(legacy.value.split(/\r?\n/));
    }

    return null;
}
