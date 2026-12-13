<script>
    import { VinylRecord } from 'phosphor-svelte';
    import FadeImage from '$lib/components/ui/FadeImage.svelte';
    import { cache } from '$lib/stores/cache.svelte';
    import { menu } from '$lib/stores/menu.svelte.js';

    let { disc, onplay, menuFor } = $props();

    let hovered = $state(false);
    let discEl = $state(null);
</script>

<div
    bind:this={discEl}
    onmouseenter={() => (hovered = true)}
    onmouseleave={() => (hovered = false)}
    ondblclick={() => onplay?.()}
    oncontextmenu={(e) => menu.openFromContext(e, menuFor(), discEl)}
    class="my-1 flex h-12 cursor-pointer items-center rounded bg-surface-40 px-2 transition-shadow
        select-none {hovered || menu.isOpenFor(discEl) ? 'shadow-[inset_0_0_12px_oklch(from_var(--primary-10)_l_c_h_/_1.0)]' : ''}"
>
    <div class="flex w-[3rem] justify-center">
        {#if disc?.coverArtId}
            <div class="flex size-10 shrink-0 items-center justify-center">
                <FadeImage
                    src={cache.getCoverArt(disc.coverArtId, 64)}
                    alt={disc.displayTitle}
                    class="max-h-full max-w-full rounded object-contain"
                    loading="lazy"
                />
            </div>
        {:else}
            <VinylRecord size={'1.5rem'} />
        {/if}
    </div>
    <span class="pl-2 font-semibold">{disc.displayTitle}</span>
</div>
