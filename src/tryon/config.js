// Tryon-Config: every number you may want to change lives here.
import { asset } from '../utils/format'

/** MediaPipe's own virtual camera: 63 degrees vertical field of view. The 3D scene must use the same value. */
export const CAMERA_FOV = 63

/** Files copied from node_modules (wasm) and downloaded (model) by scripts/setup-mediapipe.mjs */
export const WASM_URL = asset('mediapipe/wasm')
export const FACE_MODEL_URL = asset('mediapipe/face_landmarker.task')

/** GLB files are authored in metres, the 3D scene is in centimetres -> multiply by 100. */
export const MODEL_UNIT = 100

/** How fast the 3D pose follows the face. Higher = snappier but more jitter. */
export const SMOOTHING = 18

/** Hide the 3D pieces when no face was seen for this long (milliseconds). */
export const FACE_LOST_MS = 250

/** Necklaces follow only a part of the head rotation (the neck moves less than the head). 0 = still, 1 = like the head. */
export const NECK_FOLLOW = 0.3
/** The point the head turns around, in head space (cm). */
export const NECK_PIVOT = [0, -9, -2]

/** The invisible head that hides glasses arms / far earring behind the face. Turn on after you fitted HEAD in HeadOccluder.jsx. */
export const OCCLUDER_ENABLED = false

/** Product types drawn as flat colour on the face instead of a GLB. */
export const MAKEUP_TYPES = ['lips', 'blush', 'eyes']
