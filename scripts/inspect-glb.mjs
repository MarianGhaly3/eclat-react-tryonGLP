// Inspect-GLB: checks a GLB file BEFORE you put it in the store.
// Usage:  npm run inspect:glb -- public/models/glasses/sol-aviator.glb
// It prints size, triangles, real-world size, where the origin is, materials and compression,
// and warns about the usual problems (wrong unit, origin far from the anchor point, too heavy).
import { readFileSync, statSync } from 'node:fs'

const file = process.argv[2]
if (!file) { console.log('Usage: npm run inspect:glb -- path/to/model.glb'); process.exit(1) }

const buffer = readFileSync(file)
if (buffer.length < 20 || buffer.readUInt32LE(0) !== 0x46546c67) { console.log('This is not a .glb file (binary glTF).'); process.exit(1) }

// A GLB = 12-byte header, then chunks: [length][type][data]. The first chunk is the JSON description.
const jsonLength = buffer.readUInt32LE(12)
const gltf = JSON.parse(buffer.subarray(20, 20 + jsonLength).toString('utf8'))

const accessors = gltf.accessors ?? []
const min = [Infinity, Infinity, Infinity]
const max = [-Infinity, -Infinity, -Infinity]
let triangles = 0
let primitives = 0

for (const mesh of gltf.meshes ?? []) {
  for (const primitive of mesh.primitives) {
    primitives++
    const position = accessors[primitive.attributes.POSITION]
    if (position?.min && position?.max) {
      for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], position.min[i]); max[i] = Math.max(max[i], position.max[i]) }
    }
    const count = primitive.indices !== undefined ? accessors[primitive.indices].count : position?.count ?? 0
    triangles += Math.floor(count / 3)
  }
}

const size = max.map((v, i) => v - min[i])
const center = max.map((v, i) => (v + min[i]) / 2)
const fmt = (n) => (Math.round(n * 1000) / 1000).toString()
const kb = Math.round(statSync(file).size / 1024)
const extensions = gltf.extensionsUsed ?? []
const nodeScales = (gltf.nodes ?? []).filter((n) => n.scale).length

console.log(`File        : ${file}  (${kb} KB)`)
console.log(`Meshes      : ${(gltf.meshes ?? []).length}  primitives: ${primitives}  triangles: ${triangles}`)
console.log(`Materials   : ${(gltf.materials ?? []).map((m) => m.name || '(unnamed)').join(', ') || 'none'}`)
console.log(`Textures    : ${(gltf.images ?? []).length}`)
console.log(`Compression : ${extensions.filter((e) => /draco|meshopt|ktx|webp/i.test(e)).join(', ') || 'none'}`)
console.log(`Size (x,y,z): ${size.map(fmt).join(' x ')}  (should be METRES: glasses ~0.14 wide)`)
console.log(`Centre      : ${center.map(fmt).join(', ')}  (origin should sit at the anchor point, see the guide)`)

const warnings = []
const widest = Math.max(...size)
if (!isFinite(widest)) warnings.push('No POSITION min/max found - re-export the file.')
else {
  if (widest > 1) warnings.push(`Looks too big (${fmt(widest)}). The file is probably in centimetres or millimetres. Export in metres (Blender: Scene Units = Metric, Unit Scale = 1).`)
  if (widest < 0.01) warnings.push(`Looks too small (${fmt(widest)}). Check the unit scale.`)
}
if (widest > 0 && Math.abs(center[0]) > widest * 0.15) warnings.push(`The model is not centred left-right (centre x = ${fmt(center[0])}). Glasses and necklaces need the origin in the middle.`)
if (nodeScales) warnings.push(`${nodeScales} node(s) have a scale. Apply scale in Blender (Ctrl+A > Scale) so the numbers are real.`)
if (kb > 2000) warnings.push('Heavier than 2 MB: run the optimize step (guide section on gltf-transform).')
if (triangles > 30000) warnings.push('More than 30,000 triangles: too heavy for phones. Decimate or retopologise.')
if ((gltf.images ?? []).length > 6) warnings.push('Many textures: merge them (atlas) to keep loading fast.')

console.log(warnings.length ? '\nWarnings:\n - ' + warnings.join('\n - ') : '\nNo warnings.')
