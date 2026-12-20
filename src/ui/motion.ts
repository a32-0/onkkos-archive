export const LESS_MOTION = "(prefers-reduced-motion: reduce)";

export const EASE = {
  out: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  fill: "cubic-bezier(0.33, 1, 0.68, 1)",
  flight: "cubic-bezier(0.3, 0.7, 0.2, 1)",
  orbit: "cubic-bezier(0.45, 0.05, 0.35, 1)",
  rise: "cubic-bezier(0.32, 0.72, 0, 1)",
  fall: "cubic-bezier(0.4, 0, 0.9, 0.6)",
} as const;

export function moves(): boolean {
  const chosen = document.querySelector<HTMLElement>("[data-motion]")?.dataset.motion;
  return chosen ? chosen === "on" : !window.matchMedia(LESS_MOTION).matches;
}

export function animate(
  element: Element,
  frames: Keyframe[],
  duration: number,
  {
    delay = 0,
    easing = EASE.out,
    fill = "backwards",
  }: { delay?: number; easing?: string; fill?: FillMode } = {},
): Animation | null {
  return moves() ? element.animate(frames, { duration, delay, easing, fill }) : null;
}

export async function settled(animation: Animation | null): Promise<boolean> {
  try {
    await animation?.finished;
    return true;
  } catch {
    return false;
  }
}

const LEADING_NUMBER = /^\d+/;

export function countAt(text: string, progress: number): string {
  const eased = 1 - (1 - Math.min(1, Math.max(0, progress))) ** 3;
  return text.replace(LEADING_NUMBER, (number) => String(Math.round(Number(number) * eased)));
}

function count(element: Element, duration: number, delay: number): () => void {
  const node = element.firstChild;
  if (!(node instanceof Text) || !LEADING_NUMBER.test(node.data) || !moves()) return () => {};
  const full = node.data;
  const start = performance.now() + delay;
  let frame = 0;
  let written = countAt(full, 0);
  const step = (now: number) => {
    if (node.data !== written) return;
    const progress = (now - start) / duration;
    written = progress < 1 ? countAt(full, progress) : full;
    node.data = written;
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  node.data = written;
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
    if (node.data === written) node.data = full;
  };
}

export function draw(
  root: ParentNode,
  duration: number,
  delay: number,
  easing: string = EASE.out,
): () => void {
  const line = root.querySelector("[data-draw]");
  const share = line?.getAttribute("stroke-dasharray");
  const drawn =
    line && share
      ? animate(line, [{ strokeDasharray: "0 100" }, { strokeDasharray: share }], duration, {
          delay,
          easing,
        })
      : null;
  const figure = root.querySelector("[data-count]");
  const stop = figure ? count(figure, duration, delay) : () => {};
  return () => {
    drawn?.cancel();
    stop();
  };
}
