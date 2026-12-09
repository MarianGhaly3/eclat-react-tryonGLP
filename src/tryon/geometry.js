// Tryon-Geometry: small pure functions (easy to test, no React, no three.js).

/**
 * The camera picture is shown with `object-fit: cover`, so part of it is cropped.
 * Returns the numbers for camera.setViewOffset(): the full picture size (in screen pixels)
 * and the window of it that is really visible.
 */
export function coverViewOffset(viewW, viewH, srcW, srcH) {
  const scale = Math.max(viewW / srcW, viewH / srcH)
  const fullWidth = srcW * scale
  const fullHeight = srcH * scale
  return { fullWidth, fullHeight, x: (fullWidth - viewW) / 2, y: (fullHeight - viewH) / 2, width: viewW, height: viewH }
}

/** Same crop, but as a rectangle of the SOURCE picture (used when drawing the photo on a canvas). */
export function coverSourceRect(srcW, srcH, dstW, dstH) {
  const scale = Math.max(dstW / srcW, dstH / srcH)
  const sw = dstW / scale
  const sh = dstH / scale
  return { sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh }
}

/** A MediaPipe landmark (x, y from 0 to 1 over the whole picture) -> pixel inside the visible view. */
export function landmarkToView(point, view) {
  return { x: point.x * view.fullWidth - view.x, y: point.y * view.fullHeight - view.y }
}

/** Frame-rate independent smoothing factor: use it as the "t" of lerp / slerp. */
export const dampFactor = (lambda, seconds) => 1 - Math.exp(-lambda * seconds)
