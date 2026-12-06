import { audio } from '$lib/audio/manager.svelte.js';
import { audioState } from '$lib/stores/audio.svelte';
import { modal } from '$lib/stores/modal.svelte';
import { ui } from '$lib/stores/ui.svelte';

const SEEK_STEP = 5; // in seconds
const VOLUME_STEP = 5; // in percent

function isTypingTarget(target) {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'))
    );
}

export function stageShortcuts(node, options) {
    function handleKeydown(e) {
        /* Prevent trigger on OS or browser shortcuts */
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        /* Prevent trigger while typing in fields (e.g. search bar) */
        if (isTypingTarget(e.target) || modal.component) return;

        /* Prevent multiple triggers when holding down a key */
        const once = (fn) => {
            if (!e.repeat) fn();
        };

        let handled = true;
        switch (e.key) {
            case ' ':
                once(() => audio.togglePlay());
                break;
            case 'ArrowLeft':
                if (e.shiftKey) {
                    once(() => audio.previous());
                } else {
                    audio.seekBy(-SEEK_STEP);
                }
                break;
            case 'ArrowRight':
                if (e.shiftKey) {
                    once(() => audio.next());
                } else {
                    audio.seekBy(SEEK_STEP);
                }
                break;
            case 'ArrowUp':
                audio.changeVolume(VOLUME_STEP);
                break;
            case 'ArrowDown':
                audio.changeVolume(-VOLUME_STEP);
                break;
            case 'm':
            case 'M':
                once(() => audio.toggleMute());
                break;
            case 'p':
            case 'P':
                once(() => (ui.stage.showPlayQueue = !ui.stage.showPlayQueue));
                break;
            case 'c':
            case 'C':
                once(() => ui.cycleCover());
                break;
            case 'v':
            case 'V':
                ui.stage.mode = 'visualizer';
                break;
            case 'l':
            case 'L':
                ui.stage.mode = 'lyrics';
                break;
            case 's':
            case 'S':
                once(() => audio.setShuffle(!audioState.shuffled));
                break;
            case 'r':
            case 'R':
                once(() => audio.cycleRepeat());
                break;
            case 'f':
            case 'F':
                once(() => options.onToggleFullscreen?.());
                break;
            case 'Escape':
                // In browser fullscreen, Escape belongs to the browser
                if (!document.fullscreenElement) {
                    options.onClose?.();
                }
                break;
            default:
                handled = false;
        }

        if (handled) {
            e.preventDefault();
            /* Show controls when using a shortcut */
            options.onActivity?.();
        }
    }

    function handleKeyup(e) {
        if (e.key === ' ' && !isTypingTarget(e.target) && !modal.component) e.preventDefault();
    }

    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('keyup', handleKeyup);

    return {
        update(newOptions) {
            options = newOptions;
        },
        destroy() {
            window.removeEventListener('keydown', handleKeydown);
            window.removeEventListener('keyup', handleKeyup);
        }
    };
}
