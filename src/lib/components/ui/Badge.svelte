<script>
    let { text = '', onclick } = $props();
</script>

<button
    {onclick}
    class="rounded-full text-sm px-2.5 py-0.5 bg-surface-50/70 hover:underline"
    title={text}
>
    {text}
</button>
