// Tryon-Occluder: an invisible "head" that hides the parts of a piece which are behind the face (glasses arms, far earring).
// It is ON by default (OCCLUDER_ENABLED in config.js). To look at it: open the site with ?tune=1 and tick
// "try head occluder": the green mesh shows where the invisible head is.
//
// The head is two ellipsoids (centimetres, head space):
//   1. the BACK of the head, pulled back (front point at z = +2),
//   2. a smaller one for the FACE, whose front point is at z = +4.
// Lenses and frames sit in front of z = +4.5 cm, so they are never cut; only what is behind the face is hidden.
// The width (about 6.5) is a little narrower than the ears, so the NEAR arm stays visible on the side of the head.
// Numbers checked against the real sol-aviator.glb with a small ray simulation (frame and lenses 0 % hidden, far arm about 60-70 % hidden at 20-40 degrees).
export const HEAD = [
  { center: [0, 0.5, -6], radius: [6.6, 9.5, 8] },
  { center: [0, 0, -2], radius: [6.3, 9, 6] },
]

export default function HeadOccluder({ show = false }) {
  return (
    <>
      {HEAD.map((part, i) => (
        <mesh key={i} position={part.center} scale={part.radius} renderOrder={-1}>
          <sphereGeometry args={[1, 28, 20]} />
          {/* colorWrite=false: writes depth only, so nothing is painted but things behind it are hidden */}
          <meshBasicMaterial colorWrite={show} wireframe={show} color="#22ff88" />
        </mesh>
      ))}
    </>
  )
}

// The NECK: a depth-only cylinder in the body group. The back half of a necklace (the part that goes around the back of
// the neck) is behind it, so it is hidden when you look from the front; the front of the chain stays visible.
export const NECK = { center: [0, -12.5, -3], radius: [5, 4.5, 4.6] }   // x radius, half height, z radius (cm)

export function NeckOccluder({ show = false }) {
  return (
    <mesh position={NECK.center} scale={[NECK.radius[0], NECK.radius[1] * 2, NECK.radius[2]]} renderOrder={-1}>
      <cylinderGeometry args={[1, 1, 1, 28]} />
      <meshBasicMaterial colorWrite={show} wireframe={show} color="#22ff88" />
    </mesh>
  )
}
