// Setup-MediaPipe: puts the two MediaPipe files our own server must serve.
//   1. wasm folder  -> copied from node_modules (so its version always matches the installed package)
//   2. face model   -> downloaded once from Google (about 4 MB)
// Runs automatically after `npm install`. Run it again any time with: npm run setup:mediapipe
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const wasmFrom = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm')
const wasmTo = resolve(root, 'public/mediapipe/wasm')
const modelTo = resolve(root, 'public/mediapipe/face_landmarker.task')
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

if (existsSync(wasmFrom)) {
  mkdirSync(dirname(wasmTo), { recursive: true })
  cpSync(wasmFrom, wasmTo, { recursive: true })
  console.log('[mediapipe] wasm copied to public/mediapipe/wasm')
} else {
  console.log('[mediapipe] @mediapipe/tasks-vision is not installed yet - run: npm install @mediapipe/tasks-vision, then npm run setup:mediapipe')
}

if (!existsSync(modelTo)) {
  try {
    const response = await fetch(MODEL_URL)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    mkdirSync(dirname(modelTo), { recursive: true })
    writeFileSync(modelTo, Buffer.from(await response.arrayBuffer()))
    console.log('[mediapipe] face_landmarker.task downloaded')
  } catch (error) {
    // never break npm install: just tell the developer what to do by hand
    console.log(`[mediapipe] could not download the face model (${error.message}).`)
    console.log(`            Download it yourself from ${MODEL_URL}`)
    console.log('            and save it as public/mediapipe/face_landmarker.task')
  }
}
