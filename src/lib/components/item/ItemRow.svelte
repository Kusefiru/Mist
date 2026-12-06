<script>
    import { CaretLeft, CaretRight } from 'phosphor-svelte';
    import ItemCard from '$lib/components/item/ItemCard.svelte';
    import { remToPx } from '$lib/utils/pxmath';

    let {
        items = [],
        getHref,
        title,
        subtitle: renderSubtitle // destructure
    } = $props();

    let scrollContainer = $state(null);
    let scrollOffset = $state(0);
    let cardWidth = $state(remToPx(parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--card-min')
    )));
    let gap = remToPx(0.75);

    // Calculate how many cards can fit in the visible area
    let visibleCount = $state(4);

    // Derive whether we can scroll
    let canScrollLeft = $derived(scrollOffset > 0);
    let canScrollRight = $derived(scrollOffset + visibleCount < items.length);

    function scrollLeft() {
        if (canScrollLeft) {
            scrollOffset = Math.max(0, scrollOffset - 2);
        }
    }

    function scrollRight() {
        if (canScrollRight) {
            scrollOffset = Math.min(items.length - visibleCount, scrollOffset + 2);
        }
    }

    // Calculate visible count and card width based on container width
    $effect(() => {
        if (scrollContainer) {
            const updateDimensions = () => {
                const containerWidth = scrollContainer.clientWidth;
                const minCardWidth = $state(remToPx(parseFloat(
                    getComputedStyle(document.documentElement).getPropertyValue('--card-min')
                )));
                const count = Math.floor((containerWidth + gap) / (minCardWidth + gap));
                visibleCount = Math.max(1, count);
                cardWidth = (containerWidth - gap * (count - 1)) / count;
            };

            updateDimensions();
            const resizeObserver = new ResizeObserver(updateDimensions);
            resizeObserver.observe(scrollContainer);

            return () => resizeObserver.disconnect();
        }
    });

    // Calculate transform offset for smooth scrolling
    let translateX = $derived(-(scrollOffset * (cardWidth + gap)));
</script>

<div class="relative flex flex-col w-full gap-4">
    <!-- Title and navigation buttons -->
    <div class="flex items-center justify-between gap-2">
        <h2 class="select-none">{@render title()}</h2>

        <div class="flex gap-4">
            <button
                onclick={scrollLeft}
                disabled={!canScrollLeft}
                class="rounded p-2 text-ink-900 transition-colors hover:bg-surface-40 hover:text-primary-10 disabled:text-ink-500 disabled:hover:bg-transparent"
                aria-label="Scroll left"
            >
                <CaretLeft size={"1.5rem"} weight="bold" />
            </button>
            <button
                onclick={scrollRight}
                disabled={!canScrollRight}
                class="rounded p-2 text-ink-900 transition-colors hover:bg-surface-40 hover:text-primary-10 disabled:text-ink-500 disabled:hover:bg-transparent"
                aria-label="Scroll right"
            >
                <CaretRight size={"1.5rem"} weight="bold" />
            </button>
        </div>
    </div>

    <!-- Main cards container with padding -->
    <div bind:this={scrollContainer} class="relative">
        <div
            class="flex gap-3 transition-transform duration-500 ease-out"
            style="transform: translateX({translateX}px);"
        >
            {#each items as item}
                {#key item.id}
                    <div class="flex-shrink-0" style="width: {cardWidth}px;">
                        <a href={getHref(item)}>
                            <ItemCard {item}>
                                {#snippet subtitle()}
                                    {@render renderSubtitle(item)}
                                {/snippet}
                            </ItemCard>
                        </a>
                    </div>
                {/key}
            {/each}
        </div>
    </div>
</div>
