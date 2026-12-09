// Tryon-WornModel: loads ONE product GLB and puts it at its anchor.
import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { asset } from '../utils/format'
import { MODEL_UNIT } from './config'
import { resolveAnchor } from './anchors'

/** Copy the model so two ears (or two visits) never share one object. Tint the named material if asked. */
function cloneForWearing(source, tintName, color) {
  const root = source.clone(true)
  const owned = []
  root.traverse((node) => {
    if (!node.isMesh) return
    node.frustumCulled = false
    if (tintName && node.material?.name === tintName) {
      node.material = node.material.clone()
      node.material.color.set(color)
      owned.push(node.material)
    }
  })
  root.userData.owned = owned
  return root
}

export default function WornModel({ product, color, override }) {
  const { tryOn } = product
  const gltf = useGLTF(asset(tryOn.model))          // suspends while loading, throws if the file is missing
  const anchor = resolveAnchor(tryOn, override)

  const copies = useMemo(() => {
    const count = anchor.mirror ? 2 : 1
    return Array.from({ length: count }, () => cloneForWearing(gltf.scene, tryOn.tint, color))
  }, [gltf, tryOn.tint, color, anchor.mirror])

  useEffect(() => () => copies.forEach((copy) => copy.userData.owned.forEach((m) => m.dispose())), [copies])

  const size = MODEL_UNIT * anchor.scale
  const [px, py, pz] = anchor.position
  const [rx, ry, rz] = anchor.rotation

  return (
    <>
      <group position={[px, py, pz]} rotation={[rx, ry, rz]} scale={size}>
        <primitive object={copies[0]} />
      </group>
      {anchor.mirror && (
        // the other ear: same piece, flipped left <-> right
        <group position={[-px, py, pz]} rotation={[rx, -ry, -rz]} scale={[-size, size, size]}>
          <primitive object={copies[1]} />
        </group>
      )}
    </>
  )
}
