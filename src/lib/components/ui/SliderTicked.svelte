<script>
    let { value = $bindable(), ticks, format = (v) => String(v) } = $props();

    const min = $derived(ticks[0]);
    const max = $derived(ticks[ticks.length - 1]);

    let sliderRef = $state(null);
    let target = $state(null);

    const snap = (v) => ticks.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
    const shown = $derived(snap(target ?? value));
    const pos = (v) => ((v - min) / (max - min)) * 100;

    function fromPointer(clientX) {
        const rect = sliderRef.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        return snap(min + ratio * (max - min));
    }

    function handlePointerDown(e) {
        sliderRef.setPointerCapture(e.pointerId);
        target = fromPointer(e.clientX);
        e.preventDefault();
    }

    function handlePointerMove(e) {
        if (target !== null) target = fromPointer(e.clientX);
    }

    function handlePointerUp(e) {
        if (target === null) return;
        sliderRef.releasePointerCapture(e.pointerId);
        value = target;
        target = null;
    }
</script>

<div
    bind:this={sliderRef}
    class="group relative flex w-full cursor-pointer touch-none items-center select-none"
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointercancel={handlePointerUp}
>
    <div class="relative h-1 w-full grow overflow-hidden bg-surface-10">
        <div
            class="h-full bg-primary-10 transition-colors group-hover:bg-primary-20"
            style="width: {pos(shown)}%"
        ></div>
    </div>

    {#each ticks as t}
        <div
            class="absolute h-3 -translate-x-1/2 border-l-2 border-ink-500"
            style="left: {pos(t)}%"
        ></div>
        <span
            class="absolute top-full mt-2 -translate-x-1/2 text-xs font-medium text-ink-700"
            class:text-primary-10={t === shown}
            style="left: {pos(t)}%"
        >
            {format(t)}
        </span>
    {/each}

    <div
        class="absolute size-4 -translate-x-1/2 rounded-full bg-primary-10 transition-colors group-hover:bg-primary-20"
        style="left: {pos(shown)}%"
    ></div>
</div>
