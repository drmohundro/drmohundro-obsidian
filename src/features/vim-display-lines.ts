import { Notice } from 'obsidian';
import type { Feature } from '../feature';

// Minimal slice of the @replit/codemirror-vim API that Obsidian exposes globally.
type Pos = { line: number; ch: number };
type MotionArgs = { repeat: number; forward: boolean; [key: string]: unknown };
type VimState = { lastMotion: unknown };
type InputState = { operator?: string | null };
type Motions = Record<string, MotionFn>;
type MotionFn = (
  this: Motions,
  cm: unknown,
  head: Pos,
  args: MotionArgs,
  vim: VimState,
  inputState: InputState,
) => Pos;
type VimApi = {
  defineMotion(name: string, fn: MotionFn): void;
  mapCommand(
    keys: string,
    type: 'motion',
    name: string,
    args: Record<string, unknown>,
    extra: { context: string },
  ): void;
  unmap(lhs: string, ctx: string): boolean | undefined;
};

const MOTION = 'drmohundroSmartLines';
const CONTEXTS = ['normal', 'visual'];
const KEYS: Array<[string, boolean]> = [
  ['j', true],
  ['k', false],
];

function getVim(): VimApi | undefined {
  return (window as unknown as { CodeMirrorAdapter?: { Vim?: VimApi } })
    .CodeMirrorAdapter?.Vim;
}

/**
 * The equivalent of `nnoremap <expr> j v:count ? 'j' : 'gj'`: a bare j/k moves by
 * display (wrapped) line, while a count (5j) or an operator (dj) uses real lines.
 *
 * `this` is vim's internal motions table, which is how the built-ins are reached.
 */
const smartLines: MotionFn = function (cm, head, args, vim, inputState) {
  // The built-ins only preserve the goal column when the previous motion was one of
  // them. Without this, repeated j/k would drift left after crossing a short line.
  if (vim.lastMotion === smartLines) vim.lastMotion = this.moveByLines;

  // With `explicitRepeat`, vim leaves repeat at 0 when no count was typed.
  const hasCount = args.repeat > 0;
  args.repeat = Math.max(1, args.repeat);

  const motion =
    hasCount || inputState?.operator
      ? this.moveByLines
      : this.moveByDisplayLines;
  return motion.call(this, cm, head, args, vim, inputState);
};

export const vimDisplayLines: Feature = {
  id: 'vim-display-lines',
  name: 'Vim: j/k move by display line',
  description:
    'In vim mode, j and k move through wrapped lines like gj/gk. A count (5j) or an operator (dj) still uses real lines.',
  defaultEnabled: true,

  enable(plugin) {
    plugin.app.workspace.onLayoutReady(() => {
      const Vim = getVim();
      if (!Vim) {
        new Notice('Vim API not found. Is vim mode turned on?');
        return;
      }
      Vim.defineMotion(MOTION, smartLines);
      for (const context of CONTEXTS) {
        for (const [keys, forward] of KEYS) {
          Vim.mapCommand(
            keys,
            'motion',
            MOTION,
            { forward, linewise: true, explicitRepeat: true },
            { context },
          );
        }
      }
    });
  },

  disable() {
    const Vim = getVim();
    if (!Vim) return;
    // unmap removes the first match for keys+context, which is ours since
    // mapCommand prepends. Always pass a context, or it would remove vim's own j/k.
    for (const context of CONTEXTS) {
      for (const [keys] of KEYS) Vim.unmap(keys, context);
    }
  },
};
