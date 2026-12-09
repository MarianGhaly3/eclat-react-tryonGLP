// Tryon-Occluder: an invisible "head" that hides the parts of a piece which are behind the face (glasses arms, far earring).
// It is OFF until you fit it: try it with the tuning panel (?tune=1), adjust HEAD below,
// then set OCCLUDER_ENABLED = true in config.js.
export const HEAD = { center: [0, 0.5, -3], radius: [7, 9.5, 9] }   // centimetres, head space

export default function HeadOccluder({ show = false }) {
  return (
    <mesh position={HEAD.center} scale={HEAD.radius} renderOrder={-1}>
      <sphereGeometry args={[1, 28, 20]} />
      {/* colorWrite=false: writes depth only, so nothing is painted but things behind it are hidden */}
      <meshBasicMaterial colorWrite={show} wireframe={show} color="#22ff88" />
    </mesh>
  )
}
