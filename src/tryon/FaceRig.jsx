// Tryon-FaceRig: the heart of the try-on. Runs inside <Canvas>, once per frame:
//   look at the camera picture -> read the head pose -> smooth it -> move the "head" group -> three.js draws.
import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { CAMERA_FOV, FACE_LOST_MS, NECK_FOLLOW, NECK_PIVOT, SMOOTHING } from './config'
import { dampFactor } from './geometry'
import { detectFrame } from './faceTracker'

const matrix = new Matrix4()
const pivot = new Vector3()
const shifted = new Vector3()
const neckPivot = new Vector3(...NECK_PIVOT)
const bodyQuat = new Quaternion()

export default function FaceRig({ landmarker, source, view, head, body, occluder, latest, onFaceChange }) {
  const camera = useThree((state) => state.camera)
  const headRef = useRef()
  const bodyRef = useRef()
  const memo = useRef({ time: -1, done: false })
  const pose = useRef({
    seenAt: 0, visible: false, snap: true,
    pos: new Vector3(), quat: new Quaternion(), scale: new Vector3(1, 1, 1),
    nextPos: new Vector3(), nextQuat: new Quaternion(), nextScale: new Vector3(1, 1, 1),
  })

  // New picture (other camera / other photo): analyse again from scratch.
  useLayoutEffect(() => { memo.current = { time: -1, done: false } }, [source.element, source.kind])

  // The 3D camera copies MediaPipe's camera and the same crop as the <video> (object-fit: cover).
  useLayoutEffect(() => {
    if (!view) return
    camera.fov = CAMERA_FOV
    camera.aspect = view.fullWidth / view.fullHeight
    camera.setViewOffset(view.fullWidth, view.fullHeight, view.x, view.y, view.width, view.height)
    camera.updateProjectionMatrix()
  }, [camera, view])

  useFrame((_, delta) => {
    const p = pose.current
    const headGroup = headRef.current
    const bodyGroup = bodyRef.current
    if (!headGroup || !bodyGroup || !landmarker) return

    // 1. new picture? ask MediaPipe where the face is
    const result = detectFrame(landmarker, source, memo.current)
    const data = result?.facialTransformationMatrixes?.[0]?.data
    if (data) {
      matrix.fromArray(data).decompose(p.nextPos, p.nextQuat, p.nextScale)
      p.seenAt = performance.now()
      latest.current = { landmarks: result.faceLandmarks?.[0] ?? null, seenAt: p.seenAt }
      if (p.snap) { p.pos.copy(p.nextPos); p.quat.copy(p.nextQuat); p.scale.copy(p.nextScale); p.snap = false }
    }

    // 2. show the pieces only while a face was seen recently
    const seen = performance.now() - p.seenAt < FACE_LOST_MS
    if (seen !== p.visible) { p.visible = seen; onFaceChange?.(seen) }
    headGroup.visible = seen
    bodyGroup.visible = seen
    if (!seen) { p.snap = true; return }

    // 3. smooth the pose so the pieces do not shake
    const t = dampFactor(SMOOTHING, delta)
    p.pos.lerp(p.nextPos, t)
    p.quat.slerp(p.nextQuat, t)
    p.scale.lerp(p.nextScale, t)

    headGroup.position.copy(p.pos)
    headGroup.quaternion.copy(p.quat)
    headGroup.scale.copy(p.scale)

    // 4. the body group (necklaces) turns only a little: rotate around the neck, not around the head centre
    pivot.copy(neckPivot).applyQuaternion(p.quat).add(p.pos)
    bodyQuat.identity().slerp(p.quat, NECK_FOLLOW)
    bodyGroup.quaternion.copy(bodyQuat)
    bodyGroup.position.copy(pivot).sub(shifted.copy(neckPivot).applyQuaternion(bodyQuat))
    bodyGroup.scale.copy(p.scale)
  })

  return (
    <>
      <group ref={headRef} visible={false}>{occluder}{head}</group>
      <group ref={bodyRef} visible={false}>{body}</group>
    </>
  )
}
