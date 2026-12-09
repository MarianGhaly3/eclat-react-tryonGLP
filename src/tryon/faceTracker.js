// Tryon-Tracker: loads MediaPipe FaceLandmarker once and shares it.
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { FACE_MODEL_URL, WASM_URL } from './config'

const cache = {}

async function build(runningMode) {
  const fileset = await FilesetResolver.forVisionTasks(WASM_URL)
  const create = (delegate) =>
    FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate },
      runningMode,                              // 'VIDEO' for the live camera, 'IMAGE' for a still photo
      numFaces: 1,
      outputFacialTransformationMatrixes: true, // the 4x4 head pose: this is what places the GLB
      outputFaceBlendshapes: false,
    })
  try {
    return await create('GPU')
  } catch {
    return await create('CPU')                  // some phones / browsers have no GPU delegate
  }
}

/** kind: 'video' | 'image'. The same landmarker is reused every time the studio opens. */
export function getFaceLandmarker(kind) {
  const mode = kind === 'video' ? 'VIDEO' : 'IMAGE'
  if (!cache[mode]) {
    cache[mode] = build(mode).catch((error) => {
      delete cache[mode]                        // allow a retry next time
      throw error
    })
  }
  return cache[mode]
}

/**
 * Look at the current picture. Returns a MediaPipe result, or null when there is nothing new to look at
 * (the video did not move to a new frame, or a still photo was already analysed).
 */
export function detectFrame(landmarker, source, memo) {
  const el = source.element
  if (!el) return null
  if (source.kind === 'video') {
    if (el.readyState < 2 || el.currentTime === memo.time) return null
    memo.time = el.currentTime
    return landmarker.detectForVideo(el, performance.now())
  }
  if (memo.done || !el.complete || !el.naturalWidth) return null
  memo.done = true
  return landmarker.detect(el)
}
