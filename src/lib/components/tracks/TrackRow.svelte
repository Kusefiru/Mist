<script>
    import { invalidate } from '$app/navigation';
    import { page } from '$app/state';

    import { cache } from '$lib/stores/cache.svelte';
    import {
        ArrowBendUpRight,
        Broadcast,
        DotsThreeVertical,
        DownloadSimple,
        ListPlus,
        Play,
        TrashSimple,
        User,
        VinylRecord
    } from 'phosphor-svelte';
    import toast from 'svelte-french-toast';

    import { lazyLoad } from '$lib/actions/lazyLoad';
    import { formatDuration } from '$lib/utils/format';
    import { audio } from '$lib/audio/manager.svelte.js';
    import { audioState } from '$lib/stores/audio.svelte.js';
    import { ui } from '$lib/stores/ui.svelte';
    import { menu } from '$lib/stores/menu.svelte.js';
    import { download } from '$lib/opensubsonic/api';
    import Explicit from '$lib/components/ui/Explicit.svelte';
    import FadeImage from '$lib/components/ui/FadeImage.svelte';
    import FormattedArtists from '$lib/components/ui/FormattedArtists.svelte';
    import PlayingIndicator from '$lib/components/ui/PlayingIndicator.svelte';
    import Rating from '$lib/components/ui/Rating.svelte';
    import Star from '$lib/components/ui/Star.svelte';
    import { buildAddToPlaylistGroup } from '$lib/components/ui/menu/actions/playlist';
    import { goto } from '$app/navigation';

    let {
        trackId,
        sourceId = '',
        queueIds = null,
        index = 0,
        variant = 'album',
        columns = ['track', 'title', 'duration', 'quality', 'rating', 'starred', 'actions'],
        selection = null,
        buildMenu
    } = $props();

    /* Identified elements */
    let rowEl = $state(null);
    let buttonEl = $state(null);

    let track = $derived(cache.tracks.get(trackId));
    let hovered = $state(false);
    let loaded = $state(false);
    const isSelected = $derived(selection?.has(index) ?? false);
    const bgColor = $derived(
        variant === 'queue' && (isSelected || menu.isOpenFor(rowEl))
            ? 'bg-surface-20'
            : isSelected
              ? 'bg-surface-10'
              : variant === 'queue' && hovered
                ? 'bg-surface-30'
                : hovered
                  ? 'bg-surface-20'
                  : ''
    );

    /** In 'queue' variant, check that index of track in queue matches played track index
     *  Else, check that ID of track matches played track ID
     */
    let isCurrentlyPlaying = $derived(
        variant === 'queue'
            ? index === audioState.playOrder[audioState.index]
            : trackId === audioState.currentTrackId
    );

    function onclick(e) {
        if (!selection) return;
        /* Prevent selection changes when interacting with buttons */
        if (e.target.closest('a, button, input')) return;
        selection.click(index, e);
    }

    function ondblclick() {
        if (variant === 'queue') {
            audio.playIndex(index);
        } else {
            audio.setQueue(queueIds, index);
        }
    }
</script>

{#snippet cardCover(coverArt)}
    <div class="z-10 flex size-[3rem] items-center justify-center rounded p-0.5 select-none">
        <FadeImage
            class="max-h-full max-w-full rounded object-contain"
            src={coverArt}
            alt="cover"
            loading="lazy"
        />
    </div>
{/snippet}

<div
    bind:this={rowEl}
    use:lazyLoad={() => (loaded = true)}
    onmouseenter={() => (hovered = true)}
    onmouseleave={() => (hovered = false)}
    onmousedown={(e) => {
        if (e.shiftKey) e.preventDefault();
    }}
    oncontextmenu={(e) => menu.openFromContext(e, buildMenu(index), rowEl)}
    {onclick}
    {ondblclick}
    class="relative my-1 flex h-13 items-center rounded px-2 select-none"
>
    {#if loaded}
        <!-- Background effect when hovered -->
        {#if isSelected || hovered || menu.isOpenFor(rowEl)}
            <div
                class="absolute inset-0 rounded transition-shadow {bgColor}
                    {hovered || menu.isOpenFor(rowEl)
                    ? 'shadow-[inset_0_0_12px_oklch(from_var(--primary-10)_l_c_h_/_1.0)]'
                    : ''}"
            ></div>
        {/if}
        <!-- Track number -->
        {#if columns.includes('track')}
            <div class="z-10 w-[3rem] text-center select-none">
                {#if variant === 'album'}
                    {track.track}
                {:else}
                    {index + 1}
                {/if}
            </div>
        {/if}
        <!-- Album cover -->
        {#if columns.includes('cover')}
            {@render cardCover(cache.getCoverArt(track.coverArtId, 64))}
        {/if}
        {#if columns.includes('title')}
            <div class="z-10 min-w-0 flex-1 pl-2 select-none">
                <div class="flex w-full min-w-0 flex-col">
                    <span
                        class="flex w-full items-center text-lg font-semibold"
                        class:gap-1={isCurrentlyPlaying}
                        class:text-primary-10={isCurrentlyPlaying}
                    >
                        {#if isCurrentlyPlaying}
                            <PlayingIndicator size={20} paused={!audioState.playing} />
                        {/if}
                        <Explicit explicit={track.explicit} />
                        <span class="truncate" title={track.title}>{track.title}</span>
                    </span>
                    <span class="w-full truncate text-ink-800" title={track.artistsStr}
                        ><FormattedArtists
                            text={track.artistsStr}
                            artistMap={track.artistIds}
                        /></span
                    >
                </div>
            </div>
        {/if}
        {#if columns.includes('album')}
            <div class="z-10 min-w-0 flex-1 truncate pl-2 select-none" title={track.album}>
                <a href="/app/album/{track.albumId}" class="hover:underline">
                    {track.album}
                </a>
            </div>
        {/if}
        {#if columns.includes('duration')}
            <div class="z-10 w-[5rem] pr-2 text-right tabular-nums select-none">
                {formatDuration(track.duration)}
            </div>
        {/if}
        {#if columns.includes('rating')}
            <div class="z-10 flex w-[6rem] items-center justify-center pl-4 select-none">
                <Rating id={track.id} size={'1rem'} hidden={!hovered} />
            </div>
        {/if}
        {#if columns.includes('starred')}
            <div class="z-10 flex w-[3rem] items-center justify-center select-none">
                <Star id={track.id} size={'1.2rem'} hidden={!hovered} />
            </div>
        {/if}
        {#if columns.includes('quality')}
            <div
                class="z-10 flex w-[5rem] items-center justify-center rounded border-1 border-ink-600 px-2 text-sm text-ink-500 select-none"
            >
                {track.content}
            </div>
        {/if}
        {#if columns.includes('actions')}
            <div class="relative z-20 flex w-[2rem] items-center justify-center pt-1 select-none">
                {#if hovered || menu.isOpenFor(rowEl)}
                    <button
                        bind:this={buttonEl}
                        class="cursor-pointer transition-colors hover:text-primary-10"
                        onclick={(e) => {
                            e.stopPropagation();
                            menu.openFromElement(buttonEl, buildMenu(index), rowEl);
                        }}
                    >
                        <DotsThreeVertical size={'1.5rem'} weight="bold" />
                    </button>
                {/if}
            </div>
        {/if}
    {:else}
        <!-- Basic placeholder while item isn't visible -->
        <div class="flex w-full animate-pulse items-center">
            {#if columns.includes('track')}
                <div class="h-3 w-[2.5rem] rounded bg-surface-20"></div>
            {/if}
            {#if columns.includes('cover')}
                <div
                    class="relative m-2 aspect-square w-[3rem] overflow-hidden rounded bg-surface-20"
                ></div>
            {/if}
            {#if columns.includes('title')}
                <div class="flex min-w-0 flex-1 flex-col gap-2">
                    <div class="h-4 w-1/3 rounded bg-surface-20"></div>
                    <div class="h-3 w-1/3 rounded bg-surface-20"></div>
                </div>
            {/if}
            {#if columns.includes('album')}
                <div class="flex min-w-0 flex-1">
                    <div class="h-4 w-1/3 rounded bg-surface-20"></div>
                </div>
            {/if}
            {#if columns.includes('duration')}
                <div class="h-3 w-[5rem] rounded bg-surface-20"></div>
            {/if}
            {#if columns.includes('rating')}
                <div class="w-[6rem]"></div>
            {/if}
            {#if columns.includes('starred')}
                <div class="w-[3rem]"></div>
            {/if}
            {#if columns.includes('quality')}
                <div class="w-[5rem]"></div>
            {/if}
            {#if columns.includes('actions')}
                <div class="w-[2rem]"></div>
            {/if}
        </div>
    {/if}
</div>
