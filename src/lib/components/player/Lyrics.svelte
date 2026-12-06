<script>
    import { onDestroy, untrack } from 'svelte';
    import { MusicNotesSimple } from 'phosphor-svelte';
    import { audioState } from '$lib/stores/audio.svelte';
    import { fetchLyrics } from '$lib/utils/lyrics';

    let { track } = $props();

    const FOLLOW_RESUME_DELAY = 3000;

    let lyrics = $state(null);
    let loading = $state(false);
    let container = $state(null);
    let lineEls = $state([]);

    let following = $state(true);
    let resumeTimer;

    const trackId = $derived(track?.id);
    const synced = $derived(lyrics?.synced ?? false);

    // Index of the current line (-1 before the first line starts)
    const activeIndex = $derived.by(() => {
        if (!synced) return -1;
        const now = audioState.progress * 1000;
        return lyrics.lines.findLastIndex((l) => l.start <= now);
    });

    // Load lyrics when track changes
    $effect(() => {
        const id = trackId;
        lyrics = null;
        lineEls = [];
        following = true;
        clearTimeout(resumeTimer);
        if (!id) return;

        const t = untrack(() => track);
        let cancelled = false;
        loading = true;
        fetchLyrics(t)
            .then((result) => {
                if (!cancelled) lyrics = result;
            })
            .finally(() => {
                if (!cancelled) loading = false;
            });
        return () => {
            cancelled = true;
        };
    });

    // Keep the active line centered (synced only)
    $effect(() => {
        if (!synced || !following || !container) return;

        const el = lineEls[activeIndex];
        if (activeIndex >= 0 && !el) return;

        const top =
            activeIndex >= 0 ? el.offsetTop - container.clientHeight / 2 + el.offsetHeight / 2 : 0;
        container.scrollTo({ top, behavior: 'smooth' });
    });

    function pauseFollow() {
        following = false;
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => (following = true), FOLLOW_RESUME_DELAY);
    }

    function resumeFollow() {
        clearTimeout(resumeTimer);
        following = true;
    }

    onDestroy(() => clearTimeout(resumeTimer));
</script>

{#snippet message(text, icon)}
    <div class="flex flex-col items-center gap-3 text-ink-800 opacity-50 select-none">
        {#if icon}
            <MusicNotesSimple size="3rem" />
        {/if}
        <span class="text-3xl font-semibold">{text}</span>
    </div>
{/snippet}

{#if loading}
    {@render message('Loading lyrics…', false)}
{:else if !lyrics}
    {@render message('No lyrics available.', false)}
{:else if lyrics.instrumental}
    {@render message('Instrumental', true)}
{:else}
    <div class="relative h-[70vh] w-full max-w-[80vh]">
        <div
            bind:this={container}
            onwheel={pauseFollow}
            ontouchmove={pauseFollow}
            class="no-scrollbar h-full overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)] px-8 text-center select-none"
        >
            <div class="h-1/2 shrink-0"></div>

            <div class="flex flex-col gap-6 py-4">
                {#each lyrics.lines as line, i}
                    {#if !line.text}
                        <!-- Break (unsynced lyrics only) -->
                        <div class="h-6"></div>
                    {:else if synced}
                        <p
                            bind:this={lineEls[i]}
                            class="origin-center text-4xl font-bold text-balance break-words transition-[opacity,transform] duration-300"
                            class:scale-105={i === activeIndex}
                            class:text-ink-800={i !== activeIndex}
                            class:opacity-50={i !== activeIndex}
                        >
                            {line.text}
                        </p>
                    {:else}
                        <p class="text-4xl font-bold text-balance break-words">
                            {line.text}
                        </p>
                    {/if}
                {/each}
            </div>

            <div class="h-1/2 shrink-0"></div>
        </div>
    </div>
{/if}
