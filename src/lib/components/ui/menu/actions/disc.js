import {
    ArrowBendUpRight,
    ListPlus,
    Play
} from 'phosphor-svelte';
import { audio } from '$lib/audio/manager.svelte.js';
import { buildAddToPlaylistGroup } from './playlist';

export function buildDiscMenu({ ids }) {
    return [
        [{ icon: Play, label: 'Play disc', handler: () => audio.setQueue(ids) }],
        [
            {
                icon: ArrowBendUpRight,
                label: 'Queue next',
                handler: () => audio.setQueueNext(ids)
            },
            { icon: ListPlus, label: 'Queue last', handler: () => audio.setQueueLast(ids) }
        ],
        buildAddToPlaylistGroup(ids),
    ]
}
