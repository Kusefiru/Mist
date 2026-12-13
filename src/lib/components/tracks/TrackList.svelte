<script>
    import { tick, untrack } from 'svelte';
    import { SvelteSet } from 'svelte/reactivity';
    import { audio } from '$lib/audio/manager.svelte.js';
    import { menu } from '$lib/stores/menu.svelte.js';
    import { buildDiscMenu } from '$lib/components/ui/menu/actions/disc';
    import { buildSelectionMenu, buildTrackMenu } from '$lib/components/ui/menu/actions/track';
    import DiscRow from './DiscRow.svelte';
    import HeaderRow from './HeaderRow.svelte';
    import TrackRow from './TrackRow.svelte';

    let {
        discs, // Map<int,Disc>
        sourceId = '', // Origin of the tracks (album ID, ...)
        variant = 'album',
        columns = ['track', 'title', 'duration', 'quality', 'rating', 'starred', 'actions'],
        scrollToId = null, // Where to scroll if needed
        initialCount = undefined // How much tracks to show initially
    } = $props();

    const discList = $derived(Array.from(discs?.values()));
    const queueIds = $derived(discList.flatMap((d) => d.songIds));

    const rows = $derived.by(() => {
        const result = [];
        let index = 0;
        for (const disc of discList) {
            if (discList.length > 1) {
                result.push({ type: 'disc', disc, start: index, count: disc.songIds.length });
            }
            for (const trackId of disc.songIds) {
                result.push({ type: 'track', trackId, index });
                index++;
            }
        }
        return result;
    });

    // Expand logic
    let expanded = $state(false);

    const visibleRows = $derived.by(() => {
        if (initialCount == null) return rows;
        let count = 0;
        const result = [];
        for (const row of rows) {
            if (row.type === 'track') {
                if (!expanded && count >= initialCount) break;
                count++;
            }
            result.push(row);
        }
        return result;
    });

    /* Selection management */

    const selected = new SvelteSet(); // Selected indexes (not ids)
    let anchor = null; // Last clicked index, origin for shift-click ranges
    let rootEl = $state(null);
    let prevIds = [];

    // Drop selected entries whose track changed (removal, refresh...) but keep them when
    // the list merely grows (infinite scroll on the search page).
    $effect(() => {
        const ids = queueIds;
        untrack(() => {
            for (const i of [...selected]) {
                if (ids[i] === undefined || ids[i] !== prevIds[i]) selected.delete(i);
            }
            if (anchor !== null && !selected.has(anchor)) anchor = null;
            prevIds = ids;
        });
    });

    function clearSelection() {
        selected.clear();
        anchor = null;
    }

    function selectRow(i, e) {
        const additive = e.ctrlKey || e.metaKey;
        if (e.shiftKey && anchor !== null) {
            if (!additive) selected.clear();
            for (let k = Math.min(anchor, i); k <= Math.max(anchor, i); k++) selected.add(k);
        } else if (additive) {
            if (selected.has(i)) selected.delete(i);
            else selected.add(i);
            anchor = i;
        } else {
            selected.clear();
            selected.add(i);
            anchor = i;
        }
    }

    function getTrackMenu(i) {
        if (!selected.has(i)) {
            selected.clear();
            selected.add(i);
            anchor = i;
        }
        const indices = [...selected].sort((a, b) => a - b);

        if (indices.length > 1) {
            return buildSelectionMenu({
                ids: indices.map((k) => queueIds[k]),
                indices,
                sourceId,
                onRemoved: clearSelection
            });
        }
        return buildTrackMenu({ trackId: queueIds[i], index: i, variant, sourceId, queueIds });
    }

    const selection = { has: (i) => selected.has(i), click: selectRow };

    function onWindowPointerDown(e) {
        if (!selected.size || e.ctrlKey || e.metaKey || e.shiftKey) return;
        /* Ignore clicks on buttons, menus... */
        if (rootEl?.contains(e.target) || e.target.closest?.('.panel')) return;
        clearSelection();
    }

    function onWindowKeydown(e) {
        if (e.key !== 'Escape' || !selected.size) return;
        const t = e.target;
        if (t instanceof HTMLElement && t.matches('input, textarea, select')) return;
        clearSelection();
    }

    /* Disc management */
    const discIndexes = (row) => Array.from({ length: row.count }, (_, k) => row.start + k);

    /* Scroll logic */
    let scrollContainer = $state(null);

    $effect(() => {
        // Trigger on mount
        if (scrollContainer) {
            // Tick to wait for scrollContainer to exist
            // Untrack to avoid scrollContainer changes from calling this
            tick().then(() =>
                untrack(() =>
                    scrollContainer?.scrollIntoView({ block: 'center', behavior: 'smooth' })
                )
            );
        }
    });

    function scrollRef(node, trackId) {
        $effect(() => {
            if (scrollToId && trackId === scrollToId) {
                scrollContainer = node;

                /* Select target track */
                const i = queueIds.indexOf(trackId);
                selected.clear();
                selected.add(i);
                anchor = i;
            }
        });
    }
</script>

<svelte:window onpointerdown={onWindowPointerDown} onkeydown={onWindowKeydown} />

<div class="contents" bind:this={rootEl}>
    <ul class="overflow-y-hidden">
        <HeaderRow {columns} />
        {#each visibleRows as row}
            {#if row.type === 'disc'}
                <DiscRow
                    disc={row.disc}
                    onplay={() => audio.setQueue(row.disc.songIds)}
                    menuFor={() =>
                        buildDiscMenu({
                            ids: row.disc.songIds,
                            onSelect: () => selectDisc(row, {})
                        })}
                />
            {:else}
                <!-- Note: we use trackId for reference which could be an issue if tracks are duplicated.
                    However, only album support scrolling to a given track (and an album should not have duplicate trackIds).
                -->
                <li use:scrollRef={row.trackId}>
                    <TrackRow
                        trackId={row.trackId}
                        {sourceId}
                        {queueIds}
                        index={row.index}
                        {variant}
                        {columns}
                        {selection}
                        buildMenu={getTrackMenu}
                    />
                </li>
            {/if}
        {/each}
    </ul>
    {#if initialCount && queueIds.length > initialCount}
        <button
            onclick={() => (expanded = !expanded)}
            class="mt-2 flex text-sm font-bold text-ink-500 transition-colors hover:text-primary-10"
        >
            {expanded ? 'Show less' : 'Show more'}
        </button>
    {/if}
</div>
