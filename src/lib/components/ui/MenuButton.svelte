<script>
    import { page } from '$app/state';

    let { href = null, onclick = null, Icon, text = '' } = $props();

    const route = $derived(page.url.pathname);
</script>

<svelte:element
    this={href ? 'a' : 'button'}
    {href}
    {onclick}
    class="group flex cursor-pointer items-center gap-4 rounded p-2 transition-colors select-none hover:bg-surface-30"
    class:text-primary-10={route === href}
    title={text}
>
    <Icon size={'2rem'} class="shrink-0 group-hover:text-primary-10" />
    {#if text}
        <span class="truncate text-lg font-medium whitespace-nowrap">{text}</span>
    {/if}
</svelte:element>
