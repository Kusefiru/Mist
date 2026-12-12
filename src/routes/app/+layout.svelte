<!-- src/routes/app/+layout.svelte -->
<script>
    import { afterNavigate, beforeNavigate, goto } from '$app/navigation';

    import logo from '$lib/assets/logo.svg';
    import { globalShortcuts } from '$lib/actions/shortcuts';
    import { ui } from '$lib/stores/ui.svelte.js';
    import { audioState } from '$lib/stores/audio.svelte';

    import MenuPortal from '$lib/components/ui/menu/MenuPortal.svelte';
    import StageOverlay from '$lib/components/player/StageOverlay.svelte';
    import Sidebar from '$lib/components/layout/Sidebar.svelte';
    import Player from '$lib/components/player/BottomPlayer.svelte';
    import PlayQueue from '$lib/components/layout/PlayQueue.svelte';
    import SearchBar from '$lib/components/ui/search/SearchBar.svelte';
    import SplashScreen from '$lib/components/layout/SplashScreen.svelte';
    import { audio } from '$lib/audio/manager.svelte.js';
    import { cache } from '$lib/stores/cache.svelte.js';

    import { onMount } from 'svelte';
    import { slide } from 'svelte/transition';

    let { data, children } = $props();

    onMount(async () => {
        audio.restore();
    });

    // Navigation management
    let mainElement;
    const scrollPositions = new Map();

    beforeNavigate((navigation) => {
        // Save current scroll position before leaving
        if (mainElement && navigation.from) {
            scrollPositions.set(navigation.from.route.id, mainElement.scrollTop);
        }
    });

    afterNavigate((navigation) => {
        if (!mainElement) return;

        // Close stage
        ui.stage.open = false;

        // Focus on mainElement
        mainElement.focus({ preventScroll: true });

        // Skip scroll reset if navigating to a target (happens only for [album_id] page)
        const hasTarget = navigation.to?.url.searchParams.has('t');

        // On back/forward navigation, restore saved position
        if (navigation.type === 'popstate' && navigation.to?.route.id) {
            const savedPosition = scrollPositions.get(navigation.to.route.id);
            if (savedPosition !== undefined) {
                mainElement.scrollTop = savedPosition;
            } else if (!hasTarget) {
                mainElement.scrollTop = 0;
            }
        } else if (!hasTarget) {
            // On new navigation (link click, goto), scroll to top
            mainElement.scrollTop = 0;
        }
    });

    $effect(() => {
        // Save progress
        audioState.progress;
        audioState.volume;

        audioState.saveProgress();
    });

    $effect(() => {
        // Access the properties to track them
        audioState.index;
        audioState.playOrder;
        audioState.shuffled;

        audioState.saveQueue();
    });
</script>

{#if !cache.initialized}
    <SplashScreen />
{:else}
    <div
        use:globalShortcuts
        class="fixed inset-0 flex flex-col bg-surface-50"
    >
        <!-- Main Content Area -->
        <div class="bg-grain relative flex flex-1 overflow-hidden">
            <!-- Sidebar -->
            <div class="flex flex-col select-none">
                <Sidebar />
            </div>

            <!-- Main Panel OR Fullscreen Player -->
            <div class="relative flex min-w-0 flex-1 flex-col bg-surface-30">
                <!-- Top Bar -->
                <header class="flex h-topbar items-center gap-4 px-8">
                    <img src={logo} alt="Mist" class="size-[3rem] shrink-0 select-none" />
                    <SearchBar />
                </header>

                <!-- Scrollable Content -->
                <main bind:this={mainElement} class="flex-1 overflow-y-auto focus:outline-none" tabindex="0">
                    {@render children()}
                </main>
            </div>

            <!-- Play Queue Sidebar (conditionally rendered) -->
            {#if ui.main.showPlayQueue}
                <div
                    class="relative z-30 w-queue flex-shrink-0"
                    transition:slide={{ axis: 'x', duration: 200 }}
                >
                    <PlayQueue />
                </div>
            {/if}

            <!-- Bottom gradient overlay -->
            <div
                class="pointer-events-none absolute right-0 bottom-0 left-0 z-40 h-8 bg-gradient-to-b from-transparent to-surface-50"
            ></div>
        </div>

        <!-- Bottom Player -->
        <footer class="relative z-50 bg-surface-50 inset-shadow-sm inset-shadow-surface-30">
            <Player />
        </footer>

        {#if ui.stage.open}
            <div class="fixed inset-0 z-[100]">
                <StageOverlay
                    onClose={() => (ui.stage.open = !ui.stage.open)}
                />
            </div>
        {/if}
    </div>

    <MenuPortal />
{/if}
