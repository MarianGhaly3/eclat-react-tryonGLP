# ÉCLAT — Virtual Try-On Store (React)

A front-end only store built with **React 19 + Vite + Tailwind CSS v4 + react-router / react-router-dom 7.18**.
Products come from `public/js/products.json`.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in /dist
npm run preview   # serve the build
```

## Pages (routes)

| Page | Route | Folder |
| --- | --- | --- |
| Home | `/` | `src/pages/Home` |
| Shop | `/shop` (`?q=`, `?cat=`, `?sort=`, `?tryon=1`) | `src/pages/Shop` |
| Category | `/category/:categoryId` | `src/pages/Category` |
| Single product | `/product/:productId` | `src/pages/SingleProduct` |
| Get the look | `/get-the-look` | `src/pages/GetTheLook` |
| Cart | `/cart` | `src/pages/Cart` |
| Checkout | `/checkout` | `src/pages/Checkout` |

Each page lives in its own folder. The simple pages are **one file** (`Cart/Cart.jsx`, `GetTheLook/GetTheLook.jsx`)
with the sections written top to bottom and marked by comments (`Cart-Summary`, `Shop-Toolbar` …).
Bigger pages add only the files they really need (`Checkout/` has the form, the summary and the confirmation;
`Home/` has one file per section).

**Payment:** the shop takes **cash on delivery** only. Checkout asks for contact, address and delivery speed (the phone number is
required because the courier calls before delivery); there are no card fields. The order is kept in the browser (no server).

## Project structure

```
public/
  css/   styles.css, motion.css   (the design + motion classes, loaded from index.html)
  js/    products.json            (the product data)
  img/   all pictures
src/
  main.jsx            router + providers
  App.jsx             the route list
  index.css           Tailwind import + design tokens (@theme)
  pages/              one folder per page (see above)
  components/         shared UI: ProductCard, ProductGrid, Drawer, TryOnStudio, ...
    layout/           Header, Footer, TabBar, MainLayout, AppShell (also holds the toast + scroll-to-top)
    drawers/          Cart / My Looks / Menu / Search side panels
  context/            ProductsContext (loads products.json), StoreContext (cart, saved, promo, order), UIContext (toast, drawers, studio)
  hooks/              useLocalStorage, useMotion (scroll reveal), useScrolledPast
  utils/              cart.js (totals), catalog.js (filter + sort), format.js
  data/               looks.js, reviews.js
```

## Products (`public/js/products.json`)

`{ categories: [...], products: [...] }`. Add or edit a product there and it appears everywhere.
A product looks like:

```json
{ "id": "sol-aviator", "name": "Solène Aviator", "category": "eyewear", "subcategory": "Aviator",
  "price": 128, "oldPrice": 160, "rating": 4.8, "reviewCount": 412, "badge": "Bestseller", "isNew": false,
  "image": "img/p-aviator.webp", "images": ["...", "...", "..."],
  "colors": [{ "name": "Gold / Brown", "hex": "#C8A165" }], "fit": "Oval · Heart · Square",
  "tryOn": { "type": "glasses" } }
```

To use a real API later, change the one `fetch` in `src/context/ProductsContext.jsx`.

## Good to know

- **Bag**: handled by the [react-use-cart](https://www.npmjs.com/package/react-use-cart) library (`<CartProvider>` in `src/main.jsx`, `useCart()` in components). Extra shop logic (colour variants, max quantity, totals) is in `src/context/StoreContext.jsx`.
- **Saved pieces, promo code, last order** are kept in `localStorage`. Promo codes: `ECLAT10`, `FREESHIP`.
- **Try-On Studio** is a UI shell: it opens the camera (or a demo model), shows the chosen pieces and can capture a photo.
  Real face tracking can be plugged in where the `<video>` is (`src/components/TryOnStudio.jsx`).
- **Motion**: the animations live in `public/css/motion.css`. `src/hooks/useMotion.js` adds the scroll reveal.
  Elements with the class `rv` fade in on scroll — keep their `className` constant.
- **Deploying to a sub-folder** (e.g. GitHub Pages `/repo/`): set `base: '/repo/'` in `vite.config.js`.
  The router and all asset paths follow `import.meta.env.BASE_URL` automatically.
  On static hosts, add a `404.html` copy of `index.html` so direct links like `/shop` work.


## Virtual try-on (GLB + face tracking)

Glasses, earrings and necklaces are **GLB 3D files** drawn on top of the live camera. Lipstick, blush and eye colour are drawn as colour on the face.
The code is in `src/tryon/` and is plugged into `src/components/TryOnStudio.jsx`.

```bash
npm install            # installs everything (three, fiber, drei, MediaPipe are in package.json) and, in postinstall,
                       # copies the MediaPipe wasm + downloads the face model into public/mediapipe/
npm run dev            # predev re-checks those two MediaPipe files every time
```

The invisible head that hides the far glasses arm is ON (`OCCLUDER_ENABLED` in `src/tryon/config.js`, shape in `HeadOccluder.jsx`; tick "try head occluder" under `?tune=1` to see it). Makeup is blended with the real skin pixels (multiply + feathered edges), not painted flat.

**Makeup needs no GLB files.** It works as soon as the camera opens and MediaPipe's files exist. Glasses, earrings and necklaces show as small stickers until you add their GLB files.

If the makeup does not appear, the studio now shows the reason on the camera. Most common fix: `npm run setup:mediapipe` (needs internet once), then check that `public/mediapipe/face_landmarker.task` and `public/mediapipe/wasm/` exist. Pick a product from the **Makeup** tab, and look at the browser console for lines starting with `[try-on]`.

* Put your GLB files in `public/models/<glasses|earrings|necklaces>/<product-id>.glb` and set `tryOn.model` in `products.json` (see `public/models/README.md`).
* Check a file: `npm run inspect:glb -- public/models/glasses/sol-aviator.glb`
* Fit a piece on your face: open the site with `?tune=1` (for example `http://localhost:5173/?tune=1`), open the studio, move the sliders, press "Copy numbers" and paste them into that product's `tryOn`.
* The camera needs HTTPS (or localhost).

## Colours
Makeup products have 3 colours each, with a picture per colour in `public/img/colors/` (`colors[].image` in `products.json`).
Product cards, the product page, the cart and the try-on studio all follow the chosen colour. In the studio, wear a piece and tap one of the colour dots under it.
