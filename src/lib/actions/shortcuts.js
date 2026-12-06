import { audio } from '$lib/audio/manager.svelte.js';
import { audioState } from '$lib/stores/audio.svelte';
import { menu } from '$lib/stores/menu.svelte';
import { modal } from '$lib/stores/modal.svelte';
import { ui } from '$lib/stores/ui.svelte';

const SEEK_STEP = 5; // seconds
const VOLUME_STEP = 5;

const press = (run) => ({ run });
const hold = (run) => ({ run, repeat: true });

/* Global shortcuts */
const GLOBAL = {
    ' ': press(() => audio.togglePlay()),
    ArrowLeft: hold(() => audio.seekBy(-SEEK_STEP)),
    ArrowRight: hold(() => audio.seekBy(SEEK_STEP)),
    'Shift+ArrowLeft': press(() => audio.previous()),
    'Shift+ArrowRight': press(() => audio.next()),
    m: press(() => audio.toggleMute()),
    s: press(() => audio.setShuffle(!audioState.shuffled)),
    r: press(() => audio.cycleRepeat()),
    p: press(() => (ui.main.showPlayQueue = !ui.main.showPlayQueue)),
    i: press(() => ui.stage.open = !ui.stage.open),
};

/* Stage-only shortcuts */
const STAGE = {
    ArrowUp: hold(() => audio.changeVolume(VOLUME_STEP)),
    ArrowDown: hold(() => audio.changeVolume(-VOLUME_STEP)),
    p: press(() => (ui.stage.showPlayQueue = !ui.stage.showPlayQueue)),
    c: press(() => ui.cycleCover()),
    v: press(() => (ui.stage.mode = 'visualizer')),
    l: press(() => (ui.stage.mode = 'lyrics')),
    Escape: press(() => (!document.fullscreenElement && (ui.stage.open = false))),
};
let stageContext = null;

function isTypingTarget(target) {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'))
    );
}

function isInteractive(target) {
    return (
        target instanceof HTMLElement &&
        !!target.closest('button, a, summary, [role="button"], [role="menuitem"]')
    );
}

function keyId(e) {
    if (e.key.length === 1) return e.key.toLowerCase();
    return (e.shiftKey ? 'Shift+' : '') + e.key;
}

function blocked(e) {
    return isTypingTarget(e.target) || modal.component || menu.visible;
}

function handleKeydown(e) {
    /* Prevent trigger on OS and browser shortcuts or if an element is being used */
    if (e.ctrlKey || e.metaKey || e.altKey || blocked(e)) return;

    const id = keyId(e);
    const entry = (ui.stage.open && STAGE[id]) || GLOBAL[id];
    if (!entry) return;

    /* Stops the focused <main> from scrolling */
    e.preventDefault();

    /* Skip repeats */
    if (e.repeat && !entry.repeat) return;

    entry.run();
    if (ui.stage.open) {
        /* Trigger activity to show controls */
        stageContext?.onActivity?.();
    }
}

function handleKeyup(e) {
    e.preventDefault();
}

export function globalShortcuts() {
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('keyup', handleKeyup);
    return {
        destroy() {
            window.removeEventListener('keydown', handleKeydown);
            window.removeEventListener('keyup', handleKeyup);
        }
    };
}

export function stageShortcuts(node, options) {
    stageContext = options;
    return {
        update(handlers) {
            stageContext = handlers;
        },
        destroy() {
            stageContext = null;
        }
    };
}
