# PIXORA — Expo + NativeWind Migration & Implementation Plan

> **Goal:** Accurately replicate the **PIXORA** (`Edit • Enhance • Transform`) Next.js web application from `referance/image-manipulation-main/` into a production-quality, mobile-first **Expo / React Native** application using **Expo Router** and **NativeWind (Tailwind CSS)**.

---

## 1. Current Workspace Status

The Expo project in `g:\image-manipulation-app` is initialized and configured with:
- **Expo SDK 58** (`expo ~58.1.4`), **React 19.3.0**, **React Native 0.88.2**
- **Expo Router** (`src/app/`)
- **NativeWind v4** (`nativewind ^4.2.7`) + **Tailwind CSS v3** (`tailwindcss ^3.4.19`)
  - Configured in `tailwind.config.js` (`content: ["./src/**/*.{js,jsx,ts,tsx}"]`, `presets: [require("nativewind/preset")]`)
  - `babel.config.js` (`jsxImportSource: "nativewind"`, `"nativewind/babel"`)
  - `metro.config.js` (`withNativeWind(config, { input: "./src/global.css" })`)
  - `src/global.css` (`@tailwind base/components/utilities` + font variables)
  - `nativewind-env.d.ts` (NativeWind + CSS module types)
- **TypeScript** (`npx tsc --noEmit` passing) & **ESLint** (`eslint-config-expo` configured)

---

## 2. Reference App Architecture (`referance/image-manipulation-main`)

### 2.1 Brand & Design System
- **Name:** `PIXORA` — `Edit • Enhance • Transform` (`src/lib/brand.ts`)
- **Color Palette (`src/app/globals.css`):**
  - `brand-50`: `#eafaf6`, `brand-100`: `#d3f4ec`, `brand-200`: `#a9e8da`, `brand-300`: `#6fd6c2`, `brand-400`: `#2fbfa6`
  - `brand-500`: `#08a88d`, `brand-600`: `#029a80`, `brand-700`: `#02806a`, `brand-800`: `#05665a`, `brand-900`: `#05595b`
  - `ink`: `#0b1b33`
  - Light/Dark mode support (`#0b0d12` / `#131822` dark surfaces, `#ffffff` / `#f5fefc` light surfaces)

### 2.2 Screens & Routes
| Web Route | Reference Component | Expo Router Target | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `LandingPage.tsx` | `src/app/index.tsx` | Marketing home: Hero, Upload/Open Editor CTA, AI Tools Showcase (12 tools), 6 Studio Tabs overview, How It Works (3 steps), Why Choose Us (4 features), Testimonials |
| `/dashboard` | `DashboardPage.tsx` | `src/app/dashboard.tsx` | Creator workspace: Quick Actions, Face & Art AI Tools, Enhancement & Background Tools, Editing Tools shortcuts, Trust bar |
| `/editor` | `ImageEditor.tsx` | `src/app/editor.tsx` | Full image manipulation studio (`?tab=crop\|adjust\|filters\|frames\|text\|shapes`) |
| `/login` | `AuthScreen.tsx` (`signin`) | `src/app/login.tsx` | Sign In + Continue as Guest (`Deepti / deepti@pixora.ai`) |
| `/signup` | `AuthScreen.tsx` (`signup`) | `src/app/signup.tsx` | Create Account + Continue as Guest |

### 2.3 State Management (Zustand)
- **`src/store/authStore.ts`**: User session (`name`, `email`), local account store, guest login (`DEFAULT_USER`), `signIn`, `signUp`, `continueAsGuest`, `signOut`.
- **`src/store/editorStore.ts`**:
  - `image` (`src`, `width`, `height`), `texts` (`TextObject[]`), `shapes` (`ShapeObject[]`)
  - `adjustments` (`ImageAdjustments`), `filter` (`FilterSettings`), `frame` (`FrameSettings`)
  - `activeTab` (`crop | adjust | filters | frames | text | shapes`), `selectedId`, `zoom`, `isComparing`
  - Crop state (`isCropping`, `cropShape`, `cropAspect`, `cropCornerRadius`, `cropRegion`, `cropTargetSize`)
  - Mosaic brush state (`isMosaicMode`, `mosaicPattern`, `mosaicIntensity`, `mosaicBrushMode`, `mosaicBrushSize`)
  - Full `history` / `future` undo & redo snapshot stack

### 2.4 Editor Features (6 Panels)
1. **Crop & Resize (`CropPanel.tsx` + `cropShapes.ts`):**
   - 12 crop shapes: `freeform`, `rectangle`, `square`, `rounded-rectangle`, `circle`, `ellipse`, `triangle`, `diamond`, `pentagon`, `hexagon`, `star`, `heart`
   - Aspect ratio presets + Social media target sizes (WhatsApp DP, Instagram, etc.)
   - Rotate 90° CW/CCW, Flip H/V, Straighten (-45° to +45°), Resize dimensions
2. **Adjustments & Mosaic (`AdjustmentsPanel.tsx` + `adjustments.ts` + `mosaic.ts`):**
   - Light: `brightness`, `contrast`, `exposure`, `highlights`, `shadows`
   - Color: `saturation`, `temperature`, `tint`
   - Detail & Structure: `sharpness`, `detail`, `gradation`, `blur`, `opacity`, `invert`
   - Effects: `grainIntensity`, `grainRoughness`, `vignette`
   - Interactive **Mosaic Brush** (`square`, `triangle`, `hexagon`, add/erase, brush size & intensity)
3. **Filters (`FiltersPanel.tsx` + `filters.ts`):**
   - 24 filter categories (`scenes`, `classic`, `retro`, `warm-winter`, `greyscale`, `vintage`, `filmatic`, `cinematic`, `spring`, `landscape`, `artistic`, `vignette-party`, `portrait`, `still-life`, `oil-painted`, `analog`, `bw-cat`, `refreshing`, `sunned-up`, `returned`, `christmas`, `lomo-cat`, `mono`, `serenity`)
   - Adjustable filter `intensity` (0–100)
4. **Frames (`FramesPanel.tsx` + `frames.ts`):**
   - 10 frame categories (`simple`, `borders`, `shadow`, `polaroid`, `film-edge`, `wooden`, `scenes`, `classy`, `cute`, `funky`)
   - Configurable thickness, corner radius, color, Polaroid mat/caption/inner color, drop shadow angle/distance/intensity/color, and SVG frame overlays
5. **Text (`TextPanel.tsx`):**
   - Add/edit text overlays, font family, size, bold/italic/underline, alignment, fill color, opacity, drop shadow (color, blur, offset X/Y)
6. **Shapes (`ShapesPanel.tsx` + `shapes.tsx`):**
   - 30 vector shapes (`rectangle`, `rounded-rectangle`, `circle`, `ellipse`, `triangle`, `diamond`, `pentagon`, `hexagon`, `octagon`, `star`, `heart`, `cross`, `plus`, `arrow`, directional arrows, `chevron`, `cloud`, `lightning`, `shield`, `house`, `tag`, `bookmark`, `trapezoid`, `parallelogram`, `ring`, `burst`, `line`)
   - Fill color, stroke color, stroke width, stroke style (`solid`, `dashed`, `dotted`)

### 2.5 Assets to Migrate (`public/` → `assets/`)
- Sample photos (`public/images/*`: `hero-model.jpg`, `portrait-man.jpg`, `portrait-woman.jpg`, `sample-cat.jpg`, `sample-flower.jpg`, `sample-landscape.jpg`)
- AI tool thumbnails (`public/tools/*`)
- Landing & Dashboard artwork (`public/home-page/*`, `public/dashboard/*`)
- SVG frame assets (`public/borders/*`, `public/classy/*`, `public/cute/*`, `public/film-edge/*`, `public/funky/*`, `public/wooden/*`)

---

## 3. Web → Expo / React Native Technical Mapping

| Web Technology | Expo / React Native Equivalent | Notes |
| :--- | :--- | :--- |
| Next.js App Router | **Expo Router** (`src/app/`) | Typed routes, `Stack` / `Tabs`, URL params (`useLocalSearchParams`) |
| Tailwind CSS v4 (`@theme`) | **NativeWind v4** (`tailwind.config.js`) | Add `brand` colors & `ink` to `theme.extend.colors` |
| `lucide-react` | **`lucide-react-native`** + **`react-native-svg`** | Direct 1:1 icon parity |
| `zustand` | **`zustand`** | Reuse `editorStore.ts` & `authStore.ts` directly |
| `window.localStorage` | **`@react-native-async-storage/async-storage`** | Async hydration in `authStore.ts` |
| `<input type="file">` | **`expo-image-picker`** | Pick from gallery or camera |
| `<a download>` | **`expo-media-library`** + **`expo-sharing`** + **`expo-file-system`** | Save to Photos or share sheet (`png` / `jpeg` / `webp`) |
| Fabric.js + HTML5 `<canvas>` | **`@shopify/react-native-skia`** + **`react-native-gesture-handler`** | GPU-accelerated color matrices, blur, vignette, grain, SVG/path clipping, mosaic brush, draggable/rotatable text & shapes, and offscreen snapshot export |
| `<input type="range">` | **`@react-native-community/slider`** (or custom Reanimated slider) | Smooth touch scrubbing |

---

## 4. Packages to Install (via `npx expo install`)

```bash
npx expo install zustand lucide-react-native react-native-svg @shopify/react-native-skia expo-image-picker expo-image-manipulator expo-file-system expo-media-library expo-sharing @react-native-async-storage/async-storage @react-native-community/slider
```
*(Note: `@shopify/react-native-skia` includes native code — use a development build via `npx expo run:android` / `npx expo run:ios` or `eas build --profile development` rather than Expo Go.)*

---

## 5. Phased Implementation Roadmap

### Phase 1: Design Tokens, Assets & Core Stores
- [ ] Add PIXORA `brand` (`50–900`) and `ink` color tokens to `tailwind.config.js`
- [ ] Copy `referance/image-manipulation-main/public/*` assets into `assets/` and create a typed asset manifest
- [ ] Port `src/types/editor.ts`, `src/lib/brand.ts`, `src/lib/aiToolsCatalog.ts`
- [ ] Port `src/store/editorStore.ts` and `src/store/authStore.ts` (using `AsyncStorage`)

### Phase 2: Navigation & Shared Chrome
- [ ] Configure `src/app/_layout.tsx` (SafeAreaProvider, GestureHandlerRootView, ThemeProvider, Auth hydration)
- [ ] Create `BrandLogo`, `ThemeToggle`, and mobile-friendly `SiteHeader` / navigation drawer

### Phase 3: Auth, Landing & Dashboard Screens
- [ ] Build `src/app/login.tsx` and `src/app/signup.tsx` (`AuthScreen` with keyboard-avoiding layout + Guest mode)
- [ ] Build `src/app/index.tsx` (`LandingPage`: Hero, Upload/Sample picker, AI Tools grid with `ToolActionModal`, Studio Tools overview, How It Works, Why Choose Us, Testimonials)
- [ ] Build `src/app/dashboard.tsx` (`DashboardPage`: Quick Actions, AI Tool sections, Editing shortcuts, Trust bar)

### Phase 4: Skia Canvas Stage & Export Pipeline
- [ ] Build `CanvasStage` using `@shopify/react-native-skia` (`Canvas`, `Image`, `ColorMatrix`, `Blur`, `ClipPath`, `Group`, `Text`, `Path`)
- [ ] Implement pinch-to-zoom, pan, before/after compare (`isComparing`), and object selection/drag/resize/rotate gestures
- [ ] Implement offscreen Skia surface rendering for PNG/JPEG export + `expo-media-library` / `expo-sharing`

### Phase 5: Editor Panels (Bottom Sheet / Tabbed Controls)
- [ ] `EditorHeader` (Undo, Redo, Compare, Upload, Format selector, Export)
- [ ] `CropPanel` (12 shapes, aspect ratios, social presets, rotate/flip/straighten)
- [ ] `AdjustmentsPanel` (16 sliders + invert + Mosaic Brush mode)
- [ ] `FiltersPanel` (24 categories + intensity slider + thumbnail previews)
- [ ] `FramesPanel` (10 categories: Simple, Borders, Shadow, Polaroid, Film Edge, Wooden, Scenes, Classy, Cute, Funky)
- [ ] `TextPanel` (add/edit text, font, style, color, opacity, shadow)
- [ ] `ShapesPanel` (30 SVG shapes, fill/stroke/width/style)

### Phase 6: Verification & Polish
- [ ] Run `npx tsc --noEmit` and `npx expo lint`
- [ ] Verify light/dark themes, responsive phone & tablet layouts, gesture smoothness, and image export quality on device/emulator
