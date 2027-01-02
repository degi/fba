# FBA JavaScript module

`fba.mjs` provides browser- and Node-compatible translations of the numerical **Functional Branch Analysis (FBA)** and tree-generation routines (based on `docs/FBA Model 1.4.xls` by Meine Van Noordwijk and Rachmat Mulia, ICRAF).

- **Source code:** https://github.com/degi/fba
- **Online app:** https://degi.github.io/fba/

## Viewer integration

The app (`index.html`, `app.js`, `styles.css`) is organized into three top-level tabs:

1. **Single tree branches**
   - **Branches generator:** Select **Default** or a shoot library (**Teak**, **Acacia**, or **Mahogany**), set tree diameter (`2–200 cm`), and optionally enable a repeatable random seed. On page load, an initial tree is generated and rendered automatically.
   - **Tree profile modifier:** `plagio_max_angle`, `twig_angle`, `ortho_bending_angle`, and `bending_var_angle` (`0–90°`) reapply orientation to the current links via `constructTree` without rerunning `fbaBranches` or changing segment lengths and connections. Visualization changes preserve the current camera framing; loading or generating a new tree refits the camera. **Show leaves** toggles thin-instanced leaves (`Math.round(FinStruc)` per segment, scaled around **Average leaf length**, `1–100 cm`).
   - **Rendering settings:** Dialog with **Bark texture** (`plain`, `bark_brown_02` default, `japanese_camphor_bark`, `eucalyptus_bark` from `materials/bark/`), **Leaf texture** (`natural` or `materials/leaves/` with `leaf_18` default), **Background** (`white`, `colorize`, `realistic` default with `materials/country.env` IBL, Kloofendal skybox, and grass PBR ground maps in `materials/grass_ground_textures/`), and **Ground grid** (on by default).
   - **3D rendering:** Branch segments are merged into typed-array tapered 6-sided tubes (one mesh per material) with frozen world matrices. Lighting uses a directional key light with a single tightly fitted static `2048×2048` PCF shadow map (`REFRESHRATE_RENDER_ONCE`, refreshed on tree rebuild or leaf texture load). Textured leaves apply transparent-pixel RGB dilation (`createBleedFreeLeafTexture`) with `alphaCutOff = 0.45`, emissive texture tinting, waxy specular highlights, and per-instance color variation.
   - **Branch selection & pruning:** Merged branch meshes store `segmentIds` (`Int32Array`) and `facesPerSegment` in `metadata` for fast click and `requestAnimationFrame`-throttled hover picking (sky-blue hover highlight, amber-gold selected highlight, inspector card with parent-link navigation, and bidirectional **Branch table** sync via **Show in table** / **View in 3D**). The inspector's **Prune** button removes the selected branch and all descendants (root stem protected). **Prune by weight…** (`computeWeightPrunePlan`) protects the main stem (`level === 1`, falling back to largest-diameter continuation) and removes whole lateral branches up to a target mass share (`1–95%`) from the **bottom** (`start.y`) or **one side** (`Right +Z`, `Left −Z`, `Front +X`, `Back −X`) with live preview, snapshot-based **Undo** / **Restore**, and a persistent prune status bar showing removed mass (kg), share (%), and segment count.
   - **Tree summary overlay:** Combines rendered segment, leaf, and height counts with `fbaSingleTreeSimulation` means (structure, mass, variation CVs `cv_Nlinks` / `cv_length` / `cv_weight`, leaf area, and minimum crown radius). While pruned, automatically switches to remaining-tree metrics (`summarizeRenderedRows`), shows a **Pruned** badge, and displays a **Pruned branches** breakdown with **Undo** and **Restore pruned branches** controls. Hover, focus, or click **Tree summary info** to show it, and use the pin button to keep it open.
   - **Branch table:** Search, paginate, upload TSV files, or download the complete table as TSV regardless of search or pagination.

2. **Allometric model**
   - Runs `fbaSimulation` across **Shoot** or **Root** DBH steps (defaults: `2–50 cm`, `10` DBH steps, `10` iterations per step, logarithmic spacing), with optional weight-based pruning (`transformBranches` hook) applied to all generated trees or starting from a chosen DBH (`≥ minDBH`) from the bottom or one side.
   - Renders `fbaPlot` as an interactive SVG log-log chart with hover tooltips, `fbaSummary` as a paired intercept/power table (`y = a · D^b`) with a separate linear equation card for **Crown radius** (`y = a + b · D`), and a simulation table with unit-labeled headers and TSV export.

3. **Documentation**
   - Built-in reference covering the `Main` sheet overview and citations from `docs/FBA Model 1.4.xls`, tab workflows, output calculation algorithms (referencing Van Noordwijk & Mulia, 2002), input parameter comments and SVG figures from the `Input` sheet, and data formats/units.

### FBA branch parameters dialog

- Editable **Species name** field that automatically updates to `<Library> (modified)` when parameters differ from the selected library, and enforces uniqueness (case-insensitive) against built-in libraries and active custom names.
- **Upload YAML** (`.yml`, `.yaml`, `.json`) and **Download YAML** (`.yml`) with prompt-based conflict resolution when an uploaded file's species name matches an existing one.
- Segmented switch for `HowP` (**Non-parametric** vs. **Cauchy distribution**) that hides inactive `p` fields, single-column `p` and `q` probability inputs, and checkboxes for `singleLD`, `Thickening`, `OrthoPlagio`, and `DLcontinuous`.
- Dry-weight densities (`DWperV*`), `SLA`, `Areaperleaf`, `MaxLAICanopy`, and diameter thresholds (`MaxDiamTwig`, `MaxDiamBranch`) are editable; `Ncal` uses the `SIMULATION_DEFAULTS` value (`10`) for single-tree metrics and the **Iterations / step** control on the **Allometric model** tab.

## Module API

```js
import {
  fbaBranches,
  constructTree,
  fbaSimulation,
  fbaSummary,
  fbaPlot,
  getSpecies
} from "./fba.mjs";

const links = fbaBranches(20, { Randseed: 42 });
const species = getSpecies({ speciesName: "Example" });
const model = constructTree(links, species, { seed: 7 });
const tree = model.trees[0];
```

- Branch lengths and diameters returned by `fbaBranches` are in **metres**.
- `constructTree` accepts branch rows in **metres**; `readBranches` imports tab-separated branch tables in **centimetres** and converts them to metres.
- Single-tree and allometric metrics convert lengths to centimetres and truncated-cone volumes from m³ to cm³ before applying g/cm³ dry-weight densities. Mass classes retain `fba_sim`'s inclusive `MaxDiamBranch` threshold, so the branch class includes twig-sized segments.
- Additional exports: `fbaSingleTreeSimulation`, `fbaSimulation` (supports optional `transformBranches(branches, initialDiameter, iterationSeed)` hook), `fbaSummary`, `fbaPlot`, `generateTree`, `plantTrees`, `plotForest`, `plotSpeciesTrees`, `renderForest(scene, forest, BABYLON)`, `SIMULATION_DEFAULTS`, `TREE_DEFAULTS`, and the allometry, blank-value, and crown-geometry helpers.

Passing `Randseed`/`seed` makes output repeatable within this module. JavaScript's pseudorandom generator differs from R's, so seeded values are not bit-for-bit identical to R output.

Run the module tests with:

```bash
node --test fba.test.mjs
```
