export function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value));
}

export function computeStillWidth(viewportWidth: number, dpr: number): number {
  const raw = viewportWidth * (dpr || 1) * 1.25;
  const rounded = Math.round(raw / 64) * 64;
  return clamp(rounded, 1408, 2048);
}

export function computeWordmarkLetterSpacing(
  targetU: number,
  u: number,
  naturalWidth: number,
  letterCount: number
): number {
  if (letterCount <= 1) return 0;
  return (targetU * u - naturalWidth) / (letterCount - 1);
}

export function computeStageProgress(
  stageTop: number,
  stageHeight: number,
  viewportHeight: number
): number {
  const scrollable = stageHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  return clamp(-stageTop / scrollable, 0, 1);
}

export function computeTargetFrame(stageProgress: number): number {
  return Math.min(1, clamp(stageProgress, 0, 1) / 0.85) * 240;
}

export function stepPlayhead(
  cur: number,
  target: number,
  dt: number,
  hasLenis: boolean
): number {
  const k = hasLenis ? 0.6 : 0.25;
  const factor = 1 - Math.pow(1 - k, Math.max(0, dt) / 16.7);
  const next = cur + (target - cur) * factor;
  return Math.abs(target - next) <= 0.02 ? target : next;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function computeFramingT(curFrame: number): number {
  const raw = clamp((curFrame / 240 - 0.35) / 0.55, 0, 1);
  return easeInOutCubic(raw);
}

export interface DrawRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function computeDrawRect(
  canvasW: number,
  canvasH: number,
  videoAspect: number,
  framingT: number
): DrawRect {
  const boxW = canvasW;
  const boxH = Math.max((canvasW * 900) / 1440, canvasH);
  let w0: number;
  let h0: number;
  let x0: number;
  let y0: number;
  if (boxW / boxH > videoAspect) {
    w0 = boxW;
    h0 = boxW / videoAspect;
    x0 = 0;
    y0 = (boxH - h0) / 2;
  } else {
    h0 = boxH;
    w0 = boxH * videoAspect;
    x0 = (canvasW - w0) / 2;
    y0 = 0;
  }

  const h1 = canvasH;
  const w1 = canvasH * videoAspect;
  const x1 = (canvasW - w1) / 2;
  const y1 = 0;

  return {
    x: x0 + (x1 - x0) * framingT,
    y: y0 + (y1 - y0) * framingT,
    w: w0 + (w1 - w0) * framingT,
    h: h0 + (h1 - h0) * framingT,
  };
}

export interface PanelState {
  a1: number;
  a2: number;
  dash1: number;
  dash2: number;
  dashesOpacity: number;
  dashesOnRight: boolean;
}

export function computePanelStates(p: number, sceneActive: boolean): PanelState {
  const progress = clamp(p, 0, 1);
  if (!sceneActive) {
    const first = progress < 0.5;
    return {
      a1: first ? 1 : 0,
      a2: first ? 0 : 1,
      dash1: first ? clamp(progress / 0.5, 0, 1) : 1,
      dash2: first ? 0 : clamp((progress - 0.5) / 0.5, 0, 1),
      dashesOpacity: 1,
      dashesOnRight: false,
    };
  }
  const a1 =
    clamp((progress - 0.2) / 0.06, 0, 1) *
    (1 - clamp((progress - 0.43) / 0.06, 0, 1));
  const a2 = clamp((progress - 0.64) / 0.08, 0, 1);
  const dash1 = clamp((progress - 0.2) / 0.35, 0, 1);
  const dash2 = clamp((progress - 0.55) / 0.45, 0, 1);
  return {
    a1,
    a2,
    dash1,
    dash2,
    dashesOpacity: Math.max(a1, a2),
    dashesOnRight: progress < 0.55,
  };
}

export function computePartnerBarFraction(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number
): number {
  if (scrollWidth <= 0) return 1;
  const vis = clamp(clientWidth / scrollWidth, 0, 1);
  const maxScroll = Math.max(0, scrollWidth - clientWidth);
  const frac = maxScroll > 0 ? clamp(scrollLeft / maxScroll, 0, 1) : 0;
  return vis + (1 - vis) * frac;
}

export function computeNextNovubarStop(
  currentScrollY: number,
  stops: number[]
): number {
  for (let i = 0; i < stops.length; i++) {
    if (stops[i] > currentScrollY + 40) {
      return i;
    }
  }
  return 0;
}
