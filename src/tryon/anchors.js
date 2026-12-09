// Tryon-Anchors: where each product type sits on the head.
// HEAD SPACE = MediaPipe's canonical face. Units are centimetres.
//   +X = towards the right of the (un-mirrored) camera picture, +Y = up, +Z = out of the face, towards the camera.
// IMPORTANT: these are STARTING values. Fine-tune each product with the tuning panel (?tune=1)
// and save the result in products.json (offset / rotation / scale).

export const ANCHORS = {
  glasses:  { position: [0, 2.5, 4.5], rotation: [0, 0, 0], scale: 1 },
  earrings: { position: [7.0, -1.0, 0.5], rotation: [0, 0, 0], scale: 1, mirror: true },   // one GLB, drawn on both ears
  necklace: { position: [0, -12, 3], rotation: [0, 0, 0], scale: 1, body: true },           // follows the neck, not the head
}

const DEG = Math.PI / 180

/** Default anchor + the product's own tweaks (+ live tuning values) -> numbers ready for three.js. */
export function resolveAnchor(tryOn, override) {
  const base = ANCHORS[tryOn.type]
  const offset = override?.offset ?? tryOn.offset ?? [0, 0, 0]
  const rotation = override?.rotation ?? tryOn.rotation ?? [0, 0, 0]
  const scale = override?.scale ?? tryOn.scale ?? 1
  return {
    position: base.position.map((v, i) => v + offset[i]),
    rotation: base.rotation.map((v, i) => v + rotation[i] * DEG),
    scale: base.scale * scale,
    mirror: Boolean(base.mirror),
    body: Boolean(base.body),
  }
}
