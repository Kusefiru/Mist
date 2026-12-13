<script>
    import { ArrowUpRight } from 'phosphor-svelte';

    let { text = '', url = '', external = false } = $props();
</script>

<a
    href={url || undefined}
    class="flex flex-row gap-1 rounded-full bg-surface-50/70 px-2.5 py-0.5 text-sm hover:underline"
    title={text}
    target={external ? '_blank' : undefined}
    rel={external ? 'noopener noreferrer' : undefined}
>
    {text}
    {#if external}
        <ArrowUpRight size={'1.25rem'} />
    {/if}
</a>
