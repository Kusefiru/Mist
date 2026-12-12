<script>
    import {
        ArrowClockwise,
        CaretDoubleLeft,
        GearSix,
        House,
        List,
        Playlist,
        SignOut,
        Users,
        VinylRecord
    } from 'phosphor-svelte';
    import { onMount } from 'svelte';
    import toast from 'svelte-french-toast';

    import FadeImage from '$lib/components/ui/FadeImage.svelte';
    import MenuButton from '$lib/components/ui/MenuButton.svelte';
    import SettingsModal from '$lib/components/ui/modal/SettingsModal.svelte';
    import { getAvatar } from '$lib/opensubsonic/api';
    import { database } from '$lib/db/index';
    import { cache } from '$lib/stores/cache.svelte.js';
    import { menu } from '$lib/stores/menu.svelte.js';
    import { modal } from '$lib/stores/modal.svelte.js';
    import { session } from '$lib/stores/auth.svelte.js';
    import { ui } from '$lib/stores/ui.svelte.js';

    let avatar = $state(null);
    let userButton = $state(null);

    const expanded = $derived(ui.main.sidebarExpanded);

    function toggle() {
        ui.main.sidebarExpanded = !ui.main.sidebarExpanded;
    }

    const userActions = [
        [
            {
                icon: ArrowClockwise,
                label: 'Refresh',
                handler: () => {
                    toast.promise(cache.fetch(), {
                        loading: 'Refreshing library...',
                        success: 'Library successfully refreshed!',
                        error: 'Failed to refresh library.'
                    });
                }
            },
            {
                icon: SignOut,
                label: 'Logout',
                handler: () => {
                    database.clearLogin();
                    window.location.reload();
                }
            }
        ]
    ];

    onMount(async () => {
        avatar = await getAvatar(session.username);
    });
</script>

<aside
    class="flex h-full flex-col overflow-hidden px-4 transition-[width] duration-200
        {expanded ? 'w-sidebar-expanded' : 'w-sidebar'}"
>
    <!-- Section 1: header -->
    <div class="flex h-topbar shrink-0 items-center justify-between">
        {#if expanded}
            <h1 class="truncate pl-2 whitespace-nowrap">Mist</h1>
            <button
                onclick={toggle}
                class="flex shrink-0 cursor-pointer items-center justify-center rounded p-2 transition-colors hover:text-primary-10"
                title="Collapse menu"
            >
                <CaretDoubleLeft size={'1.5rem'} />
            </button>
        {:else}
            <button
                onclick={toggle}
                class="flex w-full cursor-pointer items-center justify-center rounded p-2 transition-colors hover:text-primary-10"
                title="Expand menu"
            >
                <List size={'1.5rem'} />
            </button>
        {/if}
    </div>

    <!-- Section 2: navigation -->
    <div class="flex flex-col gap-2">
        <MenuButton href="/app/home" Icon={House} text="Home" />
        <MenuButton href="/app/album/all" Icon={VinylRecord} text="Albums" />
        <MenuButton href="/app/artist/all" Icon={Users} text="Artists" />
        <MenuButton href="/app/playlist/all" Icon={Playlist} text="Playlists" />
    </div>

    <!-- Section 3: settings -->
    <div class="mt-auto flex flex-col gap-2 pb-4">
        <MenuButton onclick={() => modal.open(SettingsModal)} Icon={GearSix} text="Settings" />
        <button
            bind:this={userButton}
            class="flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded transition-colors hover:bg-surface-30 hover:text-primary-10"
            title="Account"
            onclick={(e) => {
                e.stopPropagation();
                menu.openFromElement(userButton, userActions, null, 'right-end');
            }}
        >
            <FadeImage
                src={avatar}
                alt="Avatar"
                class="size-[3rem] shrink-0 rounded-full object-cover p-1"
            />
            <span class="truncate text-lg font-semibold whitespace-nowrap">{session.username}</span>
        </button>
    </div>
</aside>
