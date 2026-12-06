<script>
    import { SpeakerSimpleLow, SpeakerSimpleHigh, SpeakerSimpleX } from 'phosphor-svelte';
    import { audio } from '$lib/audio/manager.svelte.js';
    import Slider from '$lib/components/ui/Slider.svelte';

    let { value = $bindable(), size = '1.75rem' } = $props();

    let Icon = $derived(
        value === 0 ? SpeakerSimpleX : value < 50 ? SpeakerSimpleLow : SpeakerSimpleHigh
    );
</script>

<div class="flex w-full items-center justify-end">
    <button
        onclick={() => audio.toggleMute()}
        class="pr-2 text-lg text-ink-800"
        title="Toggle mute"
    >
        <Icon {size} />
    </button>
    <Slider bind:value />
</div>
