<script>
    import {
        MagnifyingGlass,
        Play,
        RowsPlusBottom,
        RowsPlusTop,
        Shuffle,
        X
    } from 'phosphor-svelte';
    import ActionButtonIcon from '$lib/components/ui/ActionButtonIcon.svelte';
    import ActionButton from '$lib/components/ui/ActionButton.svelte';

    import { audioManager } from '$lib/audio/manager';

    let { filteredIds, filterQuery = $bindable('') } = $props();
</script>

<div class="flex items-center justify-between gap-4 pt-4 pb-2">
    <div class="flex space-x-4">
        <ActionButton
            Icon={Play}
            text="Play"
            onClick={() => {
                audioManager.setShuffle(false);
                audioManager.setQueue(filteredIds);
            }}
        />
        <ActionButtonIcon
            Icon={Shuffle}
            onClick={() => {
                audioManager.setShuffle(true);
                audioManager.setQueue(filteredIds);
            }}
        />
        <ActionButtonIcon Icon={RowsPlusTop} onClick={() => audioManager.setQueueNext(filteredIds)} />
        <ActionButtonIcon Icon={RowsPlusBottom} onClick={() => audioManager.setQueueLast(filteredIds)} />
        <div
            class="flex items-center rounded border border-transparent bg-surface-20 px-2 transition-colors focus-within:border-primary-10"
        >
            <MagnifyingGlass size={'1.5rem'} class="shrink-0 text-ink-800" />
            <input
                class="w-64 border-none bg-transparent py-1 text-sm text-ink-800 placeholder-ink-400 focus:ring-0 focus:outline-none"
                type="text"
                placeholder="Filter tracks…"
                bind:value={filterQuery}
            />
            {#if filterQuery}
                <button
                    onclick={() => (filterQuery = '')}
                    class="flex-shrink-0 text-ink-400 transition-colors hover:text-primary-10"
                    aria-label="Clear filter"
                >
                    <X size={'1.5rem'} />
                </button>
            {/if}
        </div>
    </div>
</div>
