# FBA — Functional Branch Analysis

Interactive browser application for simulating recursive tree branching, inspecting 3D architectures, and deriving allometric scaling equations using **Functional Branch Analysis (FBA)**.

- **Online app:** https://degi.github.io/fba/
- **Source code:** https://github.com/degi/fba

This web application is an updated version of **FBA Model Version 1.4** (Excel script app by Meine Van Noordwijk and Rachmat Mulia, World Agroforestry Centre / ICRAF, Bogor, Indonesia). All calculations run directly in the browser via `fba.mjs`.

## Overview

The Functional Branch Analysis (FBA) scheme derives the basic rules for reconstructing trees from fractal (self-repeating) branching assumptions of self-similarity across scales. Aboveground, stem diameter (DBH) is used to predict tree biomass, branch/twig/wood mass, leaf area, and crown radius. Belowground, proximal root diameters can be used to predict root biomass and root length.

## Features

### 1. Single tree branches

- **Branches generator:** Select a built-in species library (`Default`, `Teak`, `Acacia`, or `Mahogany`), set tree diameter (`2–200 cm`), and optionally enable a repeatable random seed.
- **Tree profile modifier:** Adjust `plagio_max_angle`, `twig_angle`, `ortho_bending_angle`, and `bending_var_angle` (`0–90°`) to reorient current branches without changing segment lengths or topology. Toggle leaves and adjust average leaf length (`1–100 cm`).
- **Rendering settings:** Choose bark textures (plain color or PBR bark maps from `materials/bark/`), leaf textures (`materials/leaves/` with edge RGB dilation to eliminate dark alpha borders), background style (`Blank white`, `Colorize`, or `Realistic`), and ground grid visibility.
- **3D view (Babylon.js):** Optimized merged branch geometry per material, static tightly fitted PCF shadows, thin-instanced leaves with per-instance color variation, orbit/zoom/pan controls, reset view, and continuous auto-rotation.
- **Branch selection & pruning:** Hover to highlight any branch segment in sky blue; click a segment (or table row) to select it in amber gold and open the inspector card (parent link navigation, level, length, diameters, angles, `FinStruc`, and **Show in table** / **View in 3D** sync). Click **Prune** to remove the selected branch and all sub-branches, or use **Prune by weight…** in **Tree profile modifier** to remove whole lateral branches up to a target mass percentage (`1–95%`) from the **bottom** or **one side** (`Right +Z`, `Left −Z`, `Front +X`, `Back −X`) with live preview. A persistent status bar and **Tree summary** show pruned mass (kg), percentage share, and **Undo** / **Restore** controls.
- **Tree summary overlay:** Shows rendered segment/leaf/height counts alongside simulation means (`fbaSingleTreeSimulation`) for structure, mass, variation CVs (`cv_Nlinks`, `cv_length`, `cv_weight`), leaf area, and minimum crown radius — switching live to remaining-tree metrics and a **Pruned branches** breakdown after pruning. Hover or pin the summary panel from the bottom-right button.
- **Branch table:** Search, paginate, upload TSV branch tables, or download the full current table as TSV.

### 2. Allometric model

- Simulate **Shoot** or **Root** branching across a DBH range (default `2–50 cm`, `10` DBH steps, `10` iterations per step, logarithmic DBH spacing).
- **Pruning options:** Optionally apply whole-branch pruning by weight (`1–95%`) **from the bottom** or **from one side** (`Right +Z`, `Left −Z`, `Front +X`, `Back −X`) to **all generated trees** or only starting **from a chosen DBH (cm)** before computing means and fitting equations.
- **Chart & equations:** Interactive SVG log-log plot with hover tooltips, paired intercept/power table (`y = a · D^b`), separate linear equation card for **Crown radius** (`y = a + b · D`), and mean leaf weight ratio.
- **Simulation table:** Human-readable headers with units in parentheses and TSV export.

### 3. Documentation

- Built-in guide covering overview and references, tab workflows, algorithms for every output value (based on `fba.mjs` and Van Noordwijk & Mulia, 2002), input parameter comments and figures adapted from `FBA Model 1.4.xls`, and data formats/units.

## Parameters & species management

Open **Modify FBA parameters** from either simulation tab to customize:

- **Species name:** Automatically updates to `<Library> (modified)` when parameters differ from the selected library. You can also enter a custom species name; names must be unique (case-insensitive) against built-in libraries and active custom names.
- **YAML / JSON import & export:** Save parameters as `.yml` (**Download YAML**) and reload `.yml`, `.yaml`, or legacy `.json` files (**Upload YAML**). If an uploaded file's species name conflicts with an existing one, you are prompted for a unique name.
- **Distribution & flag controls:** Segmented switch for `HowP` (**Non-parametric** vs. **Cauchy distribution**) that hides inactive fields, single-column `p` and `q` probability inputs, and checkboxes for `singleLD`, `Thickening`, `OrthoPlagio`, and `DLcontinuous`.

Preset shoot library values (`Teak`, `Acacia`, and `Mahogany`) originate from Manurung, G. (2010), as recorded in `docs/FBA Model 1.4.xls`.

## Running locally

Serve the project directory over HTTP (required for ES modules and texture loading):

```bash
# Using Node.js (e.g. npx serve or your preferred static server)
npx serve .

# Or using Python
python -m http.server 8080
```

Then open `http://localhost:8080/` (or the port printed by your server).

## Module usage (`fba.mjs`)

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

const sim = fbaSimulation({ Dlow: 2, Dhigh: 50, NDstep: 10, Ncal: 10, Randseed: 42 });
const summary = fbaSummary(sim);
const plot = fbaPlot(sim);
```

Run the module unit tests with:

```bash
node --test fba.test.mjs
```

Note: JavaScript's seeded PRNG differs from R's, so seeded runs are repeatable within this module but not bit-for-bit identical to R output.

## Project structure

- `index.html` — Page shell, three tab panels (`Single tree branches`, `Allometric model`, `Documentation`), and parameter/rendering dialogs.
- `app.js` — Babylon.js 3D viewer, allometric SVG chart, YAML/TSV I/O, and UI state wiring.
- `styles.css` — Layout, responsive styling, dialogs, and documentation theme.
- `fba.mjs` — Browser- and Node-compatible FBA simulation, geometry, and allometry module.
- `fba.test.mjs` — Unit tests for `fba.mjs`.
- `fba-module.md` — Module API notes.
- `materials/` — Bark PBR maps, grass ground textures, leaf textures, sky/environment maps, and DWAA EXR decoder.
- `docs/` — Original reference workbook (`FBA Model 1.4.xls`), R reference script (`fba1.txt`), and Van Noordwijk & Mulia (2002) paper.

## References

- van Noordwijk, M., Spek L.Y. and De Willigen, P., 1994. Proximal root diameters as predictors of total root system size for fractal branching models. I. Theory. *Plant and Soil* 164: 107–118.
- Spek, L.Y. and van Noordwijk, M., 1994. Proximal root diameters as predictors of total root system size for fractal branching models. II. Numerical model. *Plant and Soil* 164: 119–128.
- Van Noordwijk, M. and Mulia, R., 2002. Functional branch analysis as tool for fractal scaling above- and belowground trees for their additive and non-additive properties. *Ecological Modelling* 149: 41–51.

## License

Licensed under the [GNU General Public License v3.0](LICENSE).
