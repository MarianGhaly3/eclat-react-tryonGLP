// Tryon-FaceData: MediaPipe landmark numbers (the 478-point face mesh).
// Contours are ORDERED, so they can be drawn as a closed shape.
export const LIPS_OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
export const LIPS_INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191]

export const CHEEKS = [205, 425]              // centre of the cheek "apples"
export const FACE_SIDES = [234, 454]          // left / right edge of the face (used to measure face width)
export const EYES = [                          // each eye: outer corner, inner corner, middle of the upper lid
  { outer: 33, inner: 133, lid: 159 },
  { outer: 263, inner: 362, lid: 386 },
]
