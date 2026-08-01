// Module-level registry for workspace thumbnails so window cards can
// hit-test their positions during drag-and-drop in the overview.

export const workspaceThumbRefs: (HTMLElement | null)[] = [];

export let workspaceHoverHandler: ((index: number | null) => void) | null =
  null;

export const setWorkspaceHoverHandler = (
  fn: ((index: number | null) => void) | null,
) => {
  workspaceHoverHandler = fn;
};

/** Returns the index of the workspace thumbnail under the given screen point. */
export const findWorkspaceAtPoint = (x: number, y: number): number | null => {
  for (let i = 0; i < workspaceThumbRefs.length; i++) {
    const el = workspaceThumbRefs[i];
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return i;
  }
  return null;
};
