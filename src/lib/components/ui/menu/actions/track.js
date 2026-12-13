import { goto, invalidate } from '$app/navigation';
import { page } from '$app/state';
import {
    ArrowBendUpRight,
    Broadcast,
    DownloadSimple,
    ListPlus,
    Play,
    TrashSimple,
    User,
    VinylRecord
} from 'phosphor-svelte';
import { audio } from '$lib/audio/manager.svelte.js';
import { download } from '$lib/opensubsonic/api';
import { cache } from '$lib/stores/cache.svelte';
import { buildAddToPlaylistGroup } from './playlist';

/* Menu for a single track */
export function buildTrackMenu({ trackId, index, variant = 'album', sourceId = '', queueIds = null }) {
    const track = cache.tracks.get(trackId);
    const inPlaylist = cache.playlists.has(sourceId);

    const playGroup = [
        {
            icon: Play,
            label: 'Play',
            handler: () =>
                variant === 'queue' ? audio.playIndex(index) : audio.setQueue(queueIds, index)
        }
    ];
    const queueGroup = [
        { icon: ArrowBendUpRight, label: 'Queue next', handler: () => audio.setQueueNext(track.id) },
        { icon: ListPlus, label: 'Queue last', handler: () => audio.setQueueLast(track.id) }
    ];
    const playlistGroup = [
        ...buildAddToPlaylistGroup(track.id, inPlaylist),
        ...(inPlaylist
            ? [
                {
                    icon: TrashSimple,
                    label: 'Remove from playlist',
                    handler: () =>
                        cache.removeFromPlaylist(sourceId, index).then(() => invalidate(page.url))
                }
            ]
            : [])
    ];
    const metaGroup = [
        ...(variant !== 'album'
            ? [
                {
                    icon: VinylRecord,
                    label: 'Go to album',
                    handler: () => goto(`/app/album/${track.albumId}`)
                }
            ]
            : []),
        {
            icon: User,
            label: 'Go to artist...',
            children: [
                track.artistIds.map((a) => ({
                    icon: User,
                    label: a.name,
                    handler: () => goto(`/app/artist/${a.id}`)
                }))
            ]
        },
        {
            icon: Broadcast,
            label: "Track's radio",
            handler: () => goto(`/app/track/${trackId}/radio`)
        }
    ];
    const otherGroup = [
        ...(variant !== 'queue' && cache.user.canDownload
            ? [
                {
                    icon: DownloadSimple,
                    label: 'Download',
                    handler: () => {
                        window.location.href = download(track.id);
                    }
                }
            ]
            : []),
        ...(variant === 'queue'
            ? [{ icon: TrashSimple, label: 'Remove', handler: () => audio.remove(index) }]
            : [])
    ];

    return [playGroup, queueGroup, playlistGroup, metaGroup, otherGroup].filter((g) => g.length > 0);
}

/* Menu for several selected tracks. indices = positions in the list */
export function buildSelectionMenu({ ids, indices, sourceId = '', onRemoved = null }) {
    const inPlaylist = cache.playlists.has(sourceId);

    return [
        [{ icon: Play, label: `Play ${ids.length} tracks`, handler: () => audio.setQueue(ids) }],
        [
            { icon: ArrowBendUpRight, label: 'Queue next', handler: () => audio.setQueueNext(ids) },
            { icon: ListPlus, label: 'Queue last', handler: () => audio.setQueueLast(ids) }
        ],
        [
            ...buildAddToPlaylistGroup(ids, inPlaylist),
            ...(inPlaylist
                ? [
                    {
                        icon: TrashSimple,
                        label: 'Remove from playlist',
                        handler: () =>
                            // One call with all indices: they would shift if removed one by one
                            cache.removeFromPlaylist(sourceId, indices).then(() => {
                                onRemoved?.();
                                invalidate(page.url);
                            })
                    }
                ]
                : [])
        ]
    ];
}
