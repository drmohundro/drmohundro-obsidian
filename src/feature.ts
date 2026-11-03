import type DrMohundroPlugin from './main';

/**
 * One self-contained tweak. Each feature gets its own on/off toggle in settings,
 * and must undo everything in `disable` so it can be toggled without a reload.
 */
export interface Feature {
  id: string;
  name: string;
  description: string;
  defaultEnabled: boolean;
  enable(plugin: DrMohundroPlugin): void;
  disable(plugin: DrMohundroPlugin): void;
}
