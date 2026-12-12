import { browser } from '$app/environment';
import { saveUI, loadUI } from '$lib/db/local';
import { BarVisualizer } from '$lib/visualizers/bar';

export const COVER_OPTIONS = [
    { value: 'track', label: 'Track' },
    { value: 'album', label: 'Album' },
    { value: 'artist', label: 'Artist' }
];

export const VISUALIZER_OPTIONS = [
    { value: 'bar', label: 'Bars', component: BarVisualizer }
];

class UI {
    theme = $state('auto');
    scale = $state(1);

    main = $state({
        showPlayQueue: false,
        sidebarExpanded: false
    });

    media = $state({
        preferSonicSimilarity: true
    });

    stage = $state({
        open: false,
        showPlayQueue: false,
        mode: 'cover',
        cover: 'track',
        visualizer: 'bar',
    });

    #loaded = false;

    constructor() {
        this.load();
    }

    load() {
        if (!browser) return;

        const saved = loadUI();
        if (saved) {
            this.theme = saved.theme ?? this.theme;
            this.scale = saved.scale ?? this.scale;
            this.main = { ...this.main, ...saved.main };
            this.media = { ...this.media, ...saved.media };
            this.stage = {...this.stage, ...saved.stage,};
        }

        this.#loaded = true;
    }

    save() {
        // Wait for state to be loaded before saving anything
        if (!browser || !this.#loaded) return;

        saveUI({
            theme: $state.snapshot(this.theme),
            scale: $state.snapshot(this.scale),
            main: $state.snapshot(this.main),
            media: $state.snapshot(this.media),
            stage: $state.snapshot(this.stage)
        });
    }

    cycleCover() {
        if (this.stage.mode !== 'cover') {
            this.stage.mode = 'cover';
            return;
        }
        const i = COVER_OPTIONS.findIndex((o) => o.value === this.stage.cover);
        this.stage.cover = COVER_OPTIONS[(i + 1) % COVER_OPTIONS.length].value;
    }
}

export const ui = new UI();
