// Planos guardados (`Item.shots`): la intención de cada plano («la viñeta 3, quieta 2,5 s»), con
// la que se calcula la cámara de cualquier forma de vídeo sin volver a planificar. La cámara de
// `timeline.camera` es la de `shots.aspect`; si se retoca a mano, se guarda como propia de esa
// forma y las demás se siguen calculando de los planos.
import { wasm } from "../core";
import type { ClipInstance, Timeline } from "../editor/model";
import type { Item } from "./project.svelte";

/** Plan de planos tal como lo entiende el núcleo (`imgx-core::shots::ShotPlan`). */
export interface ShotPlan {
  shots: unknown[];
  start?: "overview" | "direct";
  end?: "overview" | "direct";
  overviewHold?: number;
}

export interface SavedShots {
  plan: ShotPlan;
  /** Proporción (ancho / alto) para la que se calculó `timeline.camera`. */
  aspect: number;
  /** Huella de la cámara tal como salió de los planos (si no coincide, se retocó a mano). */
  key: string;
  /** Cámaras retocadas a mano en otras formas. */
  edited?: { aspect: number; camera: ClipInstance[] }[];
}

/** Misma forma de vídeo (las proporciones calculadas en píxeles redondean un poco). */
export const sameAspect = (a: number, b: number) => Math.abs(a / b - 1) < 0.01;

/** Huella corta de una cámara (FNV-1a sobre su JSON). */
export function cameraKey(camera: readonly ClipInstance[]): string {
  const s = JSON.stringify(camera);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** Cámara de los planos para una forma (calculada por el núcleo). */
export function planCamera(plan: ShotPlan, size: readonly [number, number], aspect: number): ClipInstance[] {
  const out = JSON.parse(wasm.plan_shots(JSON.stringify(plan), size[0], size[1], aspect)) as { timeline: Timeline };
  return out.timeline.camera;
}

/** ¿La cámara guardada sigue siendo la de los planos? (`null`: la imagen no tiene planos). */
export function shotsState(it: Item | undefined): "auto" | "edited" | null {
  const s = it?.shots;
  if (!s || !it?.timeline?.camera?.length) return null;
  return cameraKey(it.timeline.camera) === s.key ? "auto" : "edited";
}

/**
 * Timeline con la que se ve la imagen en una forma de vídeo: la guardada si es de esa forma (o si
 * no hay planos), la retocada a mano para esa forma si la hay o, si no, la calculada de los planos.
 * El sonido y los efectos no cambian.
 */
export function timelineForAspect(it: Item, aspect: number): Timeline {
  const tl = it.timeline!;
  const s = it.shots;
  if (!s || sameAspect(s.aspect, aspect)) return tl;
  const own = s.edited?.find((e) => sameAspect(e.aspect, aspect));
  try {
    return { ...tl, camera: own?.camera ?? planCamera(s.plan, it.size, aspect) };
  } catch {
    return tl;
  }
}

/** Prefijo de los efectos que crean los planos (aislar una viñeta): se sustituyen al replanificar. */
export const SHOT_FX = "shot-";
