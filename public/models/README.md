# GLB models for the try-on

One file per product, named after the product id, inside the folder of its type:

```
models/glasses/sol-aviator.glb
models/earrings/lou-hoops.glb
models/necklaces/fleur-pendant.glb
```

Rules for every file (check with `npm run inspect:glb -- public/models/glasses/sol-aviator.glb`):

| Rule | Glasses | Earring (one piece) | Necklace |
| --- | --- | --- | --- |
| Unit | metres (about 0.14 wide) | metres | metres |
| Origin (0,0,0) | middle of the bridge, between the lenses | the post, where it goes through the ear lobe | top centre of the chain, at the front of the neck |
| Front faces | +Z | +Z | +Z |
| Up | +Y | +Y (earring hangs along -Y) | +Y (necklace hangs along -Y) |
| Arms / depth | go back along -Z | - | - |
| Weight | under 1.5 MB, under 25k triangles | under 600 KB | under 1.5 MB |

Then connect it in `public/js/products.json`:

```json
"tryOn": { "type": "glasses", "model": "models/glasses/sol-aviator.glb", "offset": [0, 0, 0], "rotation": [0, 0, 0], "scale": 1 }
```

A product without a GLB file (or with a broken one) shows the small sticker instead, so the studio never breaks.
