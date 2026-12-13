// Tryon-Occluder: an invisible "head" that hides the parts of a piece which are behind the face (glasses arms, far earring).
// It is ON by default (OCCLUDER_ENABLED in config.js). Check / adjust it with the tuning panel (?tune=1):
// tick "try head occluder" and a green mesh shows where the invisible head is.
// The front of the head is pulled BACK (front point at z = +2 cm) on purpose: the lenses and the bridge sit in front of
// z = +4.5 cm and must never be cut. Only what is behind the face (the far arm, the arm tips) is hidden.
// The width (6.6) is a little narrower than the ears, so the NEAR arm stays visible on the side of the head.
export const HEAD = { center: [0, 0.5, -6], radius: [6.6, 9.5, 8] }   // centimetres, head space

export default function HeadOccluder({ show = false }) {
  return (
    <mesh position={HEAD.center} scale={HEAD.radius} renderOrder={-1}>
      <sphereGeometry args={[1, 28, 20]} />
      {/* colorWrite=false: writes depth only, so nothing is painted but things behind it are hidden */}
      <meshBasicMaterial colorWrite={show} wireframe={show} color="#22ff88" />
    </mesh>
  )
}
