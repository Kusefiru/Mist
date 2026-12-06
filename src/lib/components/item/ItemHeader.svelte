<script>
    import { fade } from 'svelte/transition';
    import { cache } from '$lib/stores/cache.svelte';
    import { modal } from '$lib/stores/modal.svelte';
    import FadeImage from '$lib/components/ui/FadeImage.svelte';
    import ImageModal from '$lib/components/ui/modal/ImageModal.svelte';
    import Rating from '$lib/components/ui/Rating.svelte';
    import Star from '$lib/components/ui/Star.svelte';

    let {
        item,       // Must be an Album, Artist or Playlist
        title,      // Required: Header title
        subtitle,   // Optional
        category,   // Optional
        details     // Optional
    } = $props();

    let headerEl = $state(null);
    let stickyVisible = $state(false);

    $effect(() => {
        if (!headerEl) return;
        const observer = new IntersectionObserver(
            ([entry]) => { stickyVisible = !entry.isIntersecting; },
            { threshold: 0 }
        );
        observer.observe(headerEl);
        return () => observer.disconnect();
    });
</script>

{#snippet cardCover(coverArt)}
    <div class="absolute inset-0 z-0 overflow-hidden rounded-[0.4rem] [filter:blur(0)]">
        <div
            class="absolute inset-0 scale-110 bg-cover bg-center blur-md"
            style="background-image: url('{coverArt}');"
        ></div>
    </div>
    <div
        class="absolute inset-0 z-5 bg-surface-30/50 shadow-[inset_0_0_48px_oklch(from_var(--surface-40)_l_c_h_/_1.0)] dark:bg-surface-40/50"
    ></div>
    <button
        class="relative z-10 mr-4 flex size-cover-header cursor-pointer items-center justify-center"
        onclick={() =>
            modal.open(ImageModal, {
                src: cache.getCoverArt(item.coverArtId, 1024),
                alt: item.name
            })}
        aria-label="View cover art"
    >
        <FadeImage src={coverArt} alt={item.name} class="max-h-full max-w-full rounded object-contain" />
    </button>
{/snippet}

{#if item}
    <div
        bind:this={headerEl}
        class="group relative flex items-end overflow-hidden rounded-[0.4rem] p-4 shadow-md shadow-surface-50 select-none"
    >
        {@render cardCover(cache.getCoverArt(item.coverArtId))}
        <div class="relative z-10 flex flex-col pr-12 text-ink-800 lg:gap-1">
            {#if category}
                <p class="text-sm font-bold uppercase">{@render category()}</p>
            {/if}
            <h1 class="break-words text-ink-900">{@render title()}</h1>
            {#if subtitle}
                <p class="text-xl">{@render subtitle()}</p>
            {/if}
            {#if details}
                <p class="truncate text-lg font-semibold">{@render details()}</p>
            {/if}
        </div>
        <div class="absolute right-6 bottom-4 z-10 flex items-center gap-4 text-ink-800">
            <!-- Only playlists have a public field - not ideal but prevent passing a 'type' prop or similar -->
            {#if !Object.hasOwn(item, 'public')}
                <Rating id={item.id} size={'1.25rem'} />
                <Star id={item.id} size={'1.75rem'} />
            {/if}
        </div>
    </div>

    <!-- Sticky header, appears when observer goes outside the view -->
    <div class="sticky top-0 z-20 h-0 overflow-visible">
        {#if stickyVisible}
            <div class="-mx-8 bg-surface-30 px-8" transition:fade={{ duration: 150 }}>
                <div
                    class="relative flex items-end gap-3 overflow-hidden rounded-[0.4rem] px-3 py-2 shadow-md shadow-surface-50 select-none"
                >
                    <div class="absolute inset-0 z-0 overflow-hidden">
                        <div
                            class="absolute inset-0 scale-110 bg-cover bg-center blur-md"
                            style="background-image: url('{cache.getCoverArt(item.coverArtId)}');"
                        ></div>
                    </div>
                    <div
                        class="absolute inset-0 z-5 bg-surface-30/70 shadow-[inset_0_0_24px_oklch(from_var(--surface-40)_l_c_h_/_1.0)] dark:bg-surface-40/70"
                    ></div>
                    <div
                        class="relative z-10 flex size-14 flex-shrink-0 items-center justify-center overflow-hidden rounded lg:size-16"
                    >
                        <FadeImage src={cache.getCoverArt(item.coverArtId)} alt={item.name} class="max-h-full max-w-full rounded object-contain" />
                    </div>
                    <div class="relative z-10 flex min-w-0 flex-col">
                        <h2 class="truncate">{@render title()}</h2>
                        {#if subtitle}
                            <p class="truncate text-ink-800">{@render subtitle()}</p>
                        {/if}
                    </div>
                </div>
            </div>
        {/if}
    </div>
{:else}
    <div
        class="relative flex animate-pulse items-end overflow-hidden rounded-[0.4rem] bg-surface-40 p-4 shadow-md shadow-surface-50"
    >
        <div
            class="mr-4 aspect-square size-cover-header overflow-hidden rounded bg-surface-50/50"
        ></div>
    </div>
{/if}
