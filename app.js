import {
  constructTree,
  fbaBranches,
  fbaPlot,
  fbaSimulation,
  fbaSingleTreeSimulation,
  fbaSummary,
  getSpecies,
  SIMULATION_DEFAULTS,
  TREE_DEFAULTS
} from "./fba.mjs";
import { loadDwaaExrRGBA, loadReliefMaps } from "./materials/dwaaExrDecoder.js";

(() => {
  const canvas = document.getElementById("render-canvas");
  const loadingState = document.getElementById("loading-state");
  const errorState = document.getElementById("error-state");
  const tableSource = document.getElementById("table-source");
  const fileInput = document.getElementById("file-input");
  const viewSelected3dButton = document.getElementById("view-selected-3d");
  const downloadTableButton = document.getElementById("download-table");
  const branchInspector = document.getElementById("branch-inspector");
  const branchInspectorTitle = document.getElementById("branch-inspector-title");
  const branchInspectorClose = document.getElementById("branch-inspector-close");
  const branchInspectorParent = document.getElementById("branch-inspector-parent");
  const branchInspectorLevel = document.getElementById("branch-inspector-level");
  const branchInspectorLength = document.getElementById("branch-inspector-length");
  const branchInspectorDiameters = document.getElementById("branch-inspector-diameters");
  const branchInspectorAngles = document.getElementById("branch-inspector-angles");
  const branchInspectorFinStruc = document.getElementById("branch-inspector-finstruc");
  const branchInspectorShowTable = document.getElementById("branch-inspector-show-table");
  const branchPruneButton = document.getElementById("branch-prune-button");
  const pruneStatusBar = document.getElementById("prune-status-bar");
  const pruneStatusText = document.getElementById("prune-status-text");
  const pruneUndoButton = document.getElementById("prune-undo-button");
  const pruneRestoreButton = document.getElementById("prune-restore-button");
  const summaryPruneUndoButton = document.getElementById("summary-prune-undo-button");
  const summaryPruneRestoreButton = document.getElementById("summary-prune-restore-button");
  const dbhInput = document.getElementById("dbh-input");
  const speciesSelect = document.getElementById("species-select");
  const useRandomSeedInput = document.getElementById("use-random-seed");
  const randomSeedInput = document.getElementById("random-seed-input");
  const generateButton = document.getElementById("generate-tree");
  const generatorError = document.getElementById("generator-error");
  const orientationError = document.getElementById("orientation-error");
  const parameterDialog = document.getElementById("parameter-dialog");
  const parameterSpeciesNameInput = document.getElementById("parameter-species-name");
  const parameterGroups = document.getElementById("parameter-groups");
  const parameterError = document.getElementById("parameter-error");
  const parameterCount = document.getElementById("parameter-count");
  const barkTextureChoices = document.getElementById("bark-texture-choices");
  const leafTextureChoices = document.getElementById("leaf-texture-choices");
  const backgroundStyleChoices = document.getElementById("background-style-choices");
  const showLeavesInput = document.getElementById("show-leaves");
  const leafSizeInput = document.getElementById("leaf-size");
  const displaySettingsDialog = document.getElementById("display-settings-dialog");
  const pruneWeightDialog = document.getElementById("prune-weight-dialog");
  const openPruneWeightButton = document.getElementById("open-prune-weight");
  const pruneWeightRange = document.getElementById("prune-weight-range");
  const pruneWeightPercentInput = document.getElementById("prune-weight-percent");
  const pruneWeightError = document.getElementById("prune-weight-error");
  const pruneSideOptions = document.getElementById("prune-side-options");
  const prunePreviewBranches = document.getElementById("prune-preview-branches");
  const prunePreviewSegments = document.getElementById("prune-preview-segments");
  const prunePreviewMass = document.getElementById("prune-preview-mass");
  const prunePreviewPercent = document.getElementById("prune-preview-percent");
  const applyPruneWeightButton = document.getElementById("apply-prune-weight");
  const segmentCount = document.getElementById("segment-count");
  const terminalCount = document.getElementById("terminal-count");
  const treeHeight = document.getElementById("tree-height");
  const treeMetrics = document.getElementById("tree-metrics");
  const treeMetricsMode = document.getElementById("tree-metrics-mode");
  const treeMetricsDbh = document.getElementById("tree-metrics-dbh");
  const metricNumberOfLinksLabel = document.getElementById("metric-number-of-links-label");
  const metricTotalLengthLabel = document.getElementById("metric-total-length-label");
  const metricGroupPrunedSection = document.getElementById("metric-group-pruned-section");
  const treeMetricsError = document.getElementById("tree-metrics-error");
  const treeMetricsPin = document.getElementById("tree-metrics-pin");
  const treeMetricsShow = document.getElementById("tree-metrics-show");
  const tableHead = document.getElementById("table-head");
  const tableBody = document.getElementById("table-body");
  const tableSearch = document.getElementById("table-search");
  const tableCount = document.getElementById("table-count");
  const tableEmpty = document.getElementById("table-empty");
  const autoRotateViewButton = document.getElementById("auto-rotate-view");
  const pageStatus = document.getElementById("page-status");
  const previousPage = document.getElementById("previous-page");
  const nextPage = document.getElementById("next-page");
  const view3dButton = document.getElementById("view-3d");
  const viewTableButton = document.getElementById("view-table");
  const threeDView = document.getElementById("three-d-view");
  const tableView = document.getElementById("table-view");
  const pageTabTree = document.getElementById("page-tab-tree");
  const pageTabAllometric = document.getElementById("page-tab-allometric");
  const pageTabDocs = document.getElementById("page-tab-docs");
  const pageSingleTree = document.getElementById("page-single-tree");
  const pageAllometric = document.getElementById("page-allometric");
  const pageDocs = document.getElementById("page-docs");
  const alloSpeciesSelect = document.getElementById("allo-species-select");
  const alloModeSelect = document.getElementById("allo-mode-select");
  const alloDlowInput = document.getElementById("allo-dlow");
  const alloDhighInput = document.getElementById("allo-dhigh");
  const alloNdstepInput = document.getElementById("allo-ndstep");
  const alloNcalInput = document.getElementById("allo-ncal");
  const alloLogstepInput = document.getElementById("allo-logstep");
  const alloUseSeedInput = document.getElementById("allo-use-seed");
  const alloSeedInput = document.getElementById("allo-seed-input");
  const alloPruneEnabledInput = document.getElementById("allo-prune-enabled");
  const alloPruneFields = document.getElementById("allo-prune-fields");
  const alloPruneScopeSelect = document.getElementById("allo-prune-scope");
  const alloPrunePercentInput = document.getElementById("allo-prune-percent");
  const alloPruneMinDbhWrap = document.getElementById("allo-prune-min-dbh-wrap");
  const alloPruneMinDbhInput = document.getElementById("allo-prune-min-dbh");
  const alloPruneRegionSelect = document.getElementById("allo-prune-region");
  const alloPruneSideWrap = document.getElementById("allo-prune-side-wrap");
  const alloPruneSideSelect = document.getElementById("allo-prune-side");
  const alloParameterCount = document.getElementById("allo-parameter-count");
  const alloRunButton = document.getElementById("allo-run-button");
  const alloProgress = document.getElementById("allo-progress");
  const alloProgressFill = document.getElementById("allo-progress-fill");
  const alloProgressLabel = document.getElementById("allo-progress-label");
  const alloError = document.getElementById("allo-error");
  const alloPlotTitle = document.getElementById("allo-plot-title");
  const alloViewChartButton = document.getElementById("allo-view-chart");
  const alloViewTableButton = document.getElementById("allo-view-table");
  const alloChartPanel = document.getElementById("allo-chart-panel");
  const alloTablePanel = document.getElementById("allo-table-panel");
  const alloChartLegend = document.getElementById("allo-chart-legend");
  const alloEmptyState = document.getElementById("allo-empty-state");
  const alloChartSvg = document.getElementById("allo-chart-svg");
  const alloTooltip = document.getElementById("allo-tooltip");
  const alloRunSource = document.getElementById("allo-run-source");
  const alloSummaryError = document.getElementById("allo-summary-error");
  const alloSummaryGrid = document.getElementById("allo-summary-grid");
  const alloTableCount = document.getElementById("allo-table-count");
  const alloTableHead = document.getElementById("allo-table-head");
  const alloTableBody = document.getElementById("allo-table-body");
  const alloTableEmpty = document.getElementById("allo-table-empty");
  const alloDownloadTable = document.getElementById("allo-download-table");
  let lastAllometricRows = [];
  const minTreeDiameterCm = 2;
  const maxTreeDiameterCm = 200;
  const groundTextureRepeat = 32;
  const metricFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  const percentFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
  const assetUrl = relativePath => new URL(relativePath, import.meta.url).href;
  const branchesById = new Map();
  const segments = [];
  const pageSize = 50;
  const defaultCameraAlpha = -Math.PI * 0.34 + Math.PI / 2 - Math.PI / 18;
  const barkTextureDefinitions = {
    bark_brown_02: { label: "Bark brown 02", folder: "bark_brown_02_textures", prefix: "bark_brown_02", roughnessExtension: "jpg" },
    japanese_camphor_bark: { label: "Japanese camphor", folder: "japanese_camphor_bark_textures", prefix: "japanese_camphor_bark", roughnessExtension: "exr" },
    eucalyptus_bark: { label: "Eucalyptus bark", folder: "eucalyptus_bark_textures", prefix: "eucalyptus_bark", roughnessExtension: "exr" }
  };
  const leafTextureDefinitions = {
    leaf_10: { label: "Leaf 10", filename: "leaf_10-color.png" },
    leaf_11: { label: "Leaf 11", filename: "leaf_11-color.png" },
    leaf_18: { label: "Leaf 18", filename: "leaf_18-color.png" },
    leaf_19: { label: "Leaf 19", filename: "leaf_19-color.png" },
    leaf_20: { label: "Leaf 20", filename: "leaf_20-color.png" }
  };
  const leafAlphaCutoff = 0.45;
  const leafMaxTextureSize = 512;
  const barkTextureSets = new Map();
  const leafTextures = new Map();
  let currentTable = { headers: [], values: [] };
  let renderedHeadersKey = "";
  let currentSourceName = "";
  let currentPage = 1;
  let hasTreeMetrics = false;
  let treeSummaryPinned = false;
  const speciesLibraryOverrides = {
    Teak: {
      AvNsub: 2.187335092,
      DMin: 1.172079772,
      RangeDmin: 0.866666667,
      Prob1P: 0.005277045,
      Prob2P: 0.065963061,
      Prob3P: 0.208443272,
      Prob4P: 0.422163588,
      Prob5P: 0.155672823,
      Prob6P: 0.142480211,
      Prob1Q: 0.170731707,
      Prob2Q: 0.184281843,
      Prob3Q: 0.181571816,
      Prob4Q: 0.208672087,
      Prob5Q: 0.254742547,
      InterceptTwig: 22.362,
      SlopeTwig: 23.692,
      InterceptBranch: 48,
      InterceptWood: 78.7,
      Dmaxfin: 1.43,
      Dzerofin: 3.6,
      Maxfindens: 0.179794564,
      LocalityTC: 0.0055,
      ScaleTC: 0.0057
    },
    Acacia: {
      AvNsub: 2.132420091,
      DMin: 0.312056738,
      RangeDmin: 0.3,
      Prob1P: 0.01826484,
      Prob2P: 0.068493151,
      Prob3P: 0.114155251,
      Prob4P: 0.415525114,
      Prob5P: 0.164383562,
      Prob6P: 0.219178082,
      Prob1Q: 0.214611872,
      Prob2Q: 0.196347032,
      Prob3Q: 0.173515982,
      Prob4Q: 0.214611872,
      Prob5Q: 0.0456621,
      InterceptTwig: 24.056,
      SlopeTwig: 1.2761,
      InterceptBranch: 58.93277311,
      InterceptWood: 178.1851852,
      Dmaxfin: 0.433333333,
      Dzerofin: 0.633333333,
      Maxfindens: 1.21117151,
      LocalityTC: 0.0054,
      ScaleTC: 0.0049
    },
    Mahogany: {
      AvNsub: 2.687150838,
      DMin: 0.8839599,
      RangeDmin: 1.066666667,
      Prob1P: 0.027932961,
      Prob2P: 0.134078212,
      Prob3P: 0.318435754,
      Prob4P: 0.240223464,
      Prob5P: 0.134078212,
      Prob6P: 0.145251397,
      Prob1Q: 0.206703911,
      Prob2Q: 0.201117318,
      Prob3Q: 0.162011173,
      Prob4Q: 0.122905028,
      Prob5Q: 0.150837989,
      MaxDiamBranch: 10,
      Dmaxfin: 1.533333333,
      Dzerofin: 2.9,
      Maxfindens: 0.499987708,
      LocalityTC: 0.0074,
      ScaleTC: 0.0072
    }
  };
  const customSpeciesOptionValue = "__custom__";
  const builtInSpeciesNames = [...speciesSelect.options].map(option => option.value);
  const normalizeSpeciesName = name => name.trim().replace(/\s+/g, " ").toLowerCase();
  let selectedLibrary = speciesSelect.value;
  let customSpeciesName = null;
  let selectedSpecies = selectedLibrary;
  const isSpeciesNameTaken = (name, allowName = null) => {
    const normalized = normalizeSpeciesName(name);
    if (!normalized) return false;
    if (allowName && normalizeSpeciesName(allowName) === normalized) return false;
    if (builtInSpeciesNames.some(existing => normalizeSpeciesName(existing) === normalized)) {
      return true;
    }
    return customSpeciesName !== null && normalizeSpeciesName(customSpeciesName) === normalized;
  };
  const suggestUniqueSpeciesName = baseName => {
    const clean = baseName.trim().replace(/\s+/g, " ") || "Custom species";
    const first = `${clean} (custom)`;
    if (!isSpeciesNameTaken(first)) return first;
    let index = 2;
    while (isSpeciesNameTaken(`${clean} ${index}`)) index += 1;
    return `${clean} ${index}`;
  };
  const slugifyName = name => name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "species";
  const speciesSlug = () => slugifyName(selectedSpecies);
  const loadSpeciesLibrary = speciesName => {
    const preset = speciesName === "Default"
      ? { Randseed: 42 }
      : { MaxDiamBranch: 10, Randseed: 62240, ...speciesLibraryOverrides[speciesName] };
    return {
      ...SIMULATION_DEFAULTS,
      ...TREE_DEFAULTS,
      Dlow: minTreeDiameterCm,
      Dhigh: maxTreeDiameterCm,
      ...preset
    };
  };
  let defaultFbaParameters = loadSpeciesLibrary(selectedSpecies);
  let fbaParameters = { ...defaultFbaParameters, Randseed: null };
  let engine;
  let scene;
  let camera;
  let autoRotationEnabled = false;
  let keyLight;
  let shadowGenerator;
  let ground;
  let groundMaterial;
  let groundGrid;
  let realisticEnvironmentTexture;
  let realisticSkyTexture;
  let realisticSkybox;
  let realisticEnvironmentLoading = false;
  let groundDiffuseTexture;
  let groundRoughnessTexture;
  let groundRoughnessLoading = false;
  let groundNormalTexture;
  let groundAmbientTexture;
  let groundReliefLoading = false;
  let branchMeshes = [];
  let selectionHighlightMesh = null;
  let selectionHighlightMaterial = null;
  let selectedBranchId = null;
  let hoverHighlightMesh = null;
  let hoverHighlightMaterial = null;
  let hoveredBranchId = null;
  let pruneHistory = [];
  let originalTreeSnapshot = null;
  let lastSimulatedMetrics = null;
  let lastMetricsDbh = null;
  let materialPalette;
  let realisticBarkMaterials = [];
  let treeBounds;
  let activeRows = [];
  let orientationSourceRows = [];
  let orientationSeed = null;
  let treeScale = 1;
  const visualizationSettings = {
    background: "realistic",
    barkTexture: "bark_brown_02",
    leafTexture: "leaf_18",
    groundGrid: true,
    showStructureSummary: true
  };
  renderBarkTextureChoices();
  renderLeafTextureChoices();
  renderBackgroundStyleChoices();

  function setError(message) {
    loadingState.hidden = true;
    errorState.hidden = false;
    errorState.textContent = message;
  }

  function renderLeafTextureChoices() {
    const options = [
      { value: "natural", label: "Natural color" },
      ...Object.entries(leafTextureDefinitions).map(([value, definition]) => ({
        value,
        label: definition.label,
        filename: definition.filename
      }))
    ];
    for (const option of options) {
      const label = document.createElement("label");
      label.className = "leaf-texture-choice";
      label.title = option.label;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "leaf-texture";
      input.value = option.value;
      input.setAttribute("aria-label", option.label);
      input.checked = option.value === visualizationSettings.leafTexture;
      const sample = document.createElement("span");
      sample.className = "leaf-texture-sample";
      if (option.filename) {
        const image = document.createElement("img");
        image.src = assetUrl(`./materials/leaves/${option.filename}`);
        image.alt = "";
        sample.append(image);
      }
      label.append(input, sample);
      leafTextureChoices.append(label);
    }
  }

  function dilateTransparentRgb(imageData) {
    const { width, height, data } = imageData;
    const pixelCount = width * height;
    const visited = new Uint8Array(pixelCount);
    const queue = new Int32Array(pixelCount);
    const opaqueThreshold = 200;
    let tail = 0;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let opaqueCount = 0;

    for (let y = 0; y < height; y += 1) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x += 1) {
        const idx = rowOffset + x;
        const off = idx * 4;
        if (data[off + 3] < opaqueThreshold) continue;
        visited[idx] = 1;
        sumR += data[off];
        sumG += data[off + 1];
        sumB += data[off + 2];
        opaqueCount += 1;

        const hasNonOpaqueNeighbor =
          (x > 0 && data[off - 1] < opaqueThreshold) ||
          (x + 1 < width && data[off + 7] < opaqueThreshold) ||
          (y > 0 && data[off - width * 4 + 3] < opaqueThreshold) ||
          (y + 1 < height && data[off + width * 4 + 3] < opaqueThreshold);
        if (hasNonOpaqueNeighbor) queue[tail++] = idx;
      }
    }

    const avgR = opaqueCount ? Math.round(sumR / opaqueCount) : 72;
    const avgG = opaqueCount ? Math.round(sumG / opaqueCount) : 96;
    const avgB = opaqueCount ? Math.round(sumB / opaqueCount) : 44;

    let head = 0;
    while (head < tail) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx / width) | 0;
      const srcOff = idx * 4;
      const r = data[srcOff];
      const g = data[srcOff + 1];
      const b = data[srcOff + 2];

      const spread = nIdx => {
        if (visited[nIdx]) return;
        visited[nIdx] = 1;
        const dstOff = nIdx * 4;
        data[dstOff] = r;
        data[dstOff + 1] = g;
        data[dstOff + 2] = b;
        queue[tail++] = nIdx;
      };
      if (x > 0) spread(idx - 1);
      if (x + 1 < width) spread(idx + 1);
      if (y > 0) spread(idx - width);
      if (y + 1 < height) spread(idx + width);
    }

    for (let idx = 0; idx < pixelCount; idx += 1) {
      if (visited[idx]) continue;
      const off = idx * 4;
      data[off] = avgR;
      data[off + 1] = avgG;
      data[off + 2] = avgB;
    }
    return imageData;
  }

  function createBleedFreeLeafTexture(textureId, image) {
    const scale = Math.min(1, leafMaxTextureSize / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, width, height);
    const dilated = dilateTransparentRgb(ctx.getImageData(0, 0, width, height));
    const texture = BABYLON.RawTexture.CreateRGBATexture(
      new Uint8Array(dilated.data.buffer),
      width,
      height,
      scene,
      true,
      false,
      BABYLON.Texture.TRILINEAR_SAMPLINGMODE
    );
    texture.name = `leaf-${textureId}`;
    texture.hasAlpha = true;
    texture.gammaSpace = true;
    texture.level = 1.25;
    texture.wrapU = BABYLON.Texture.CLAMP_ADDRESSMODE;
    texture.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
    texture.anisotropicFilteringLevel = 8;
    return texture;
  }

  function getLeafTexture(textureId) {
    let texture = leafTextures.get(textureId);
    if (!texture) {
      const option = leafTextureChoices.querySelector(`input[value="${textureId}"]`);
      const image = option && option.parentElement.querySelector("img");
      if (image && image.complete && image.naturalWidth && image.naturalHeight) {
        try {
          texture = createBleedFreeLeafTexture(textureId, image);
        } catch (error) {
          console.warn("Falling back to direct leaf texture loading.", error);
        }
      }
      if (!texture) {
        const definition = leafTextureDefinitions[textureId];
        const url = assetUrl(`./materials/leaves/${definition.filename}`);
        texture = new BABYLON.Texture(
          url,
          scene,
          false,
          false,
          BABYLON.Texture.TRILINEAR_SAMPLINGMODE,
          () => {
            const shadowMap = shadowGenerator && shadowGenerator.getShadowMap();
            if (shadowMap && visualizationSettings.leafTexture === textureId) {
              shadowMap.resetRefreshCounter();
            }
          },
          (message, exception) => {
            if (leafTextures.get(textureId) === texture) leafTextures.delete(textureId);
            if (visualizationSettings.leafTexture !== textureId) return;
            const error = exception || new Error(message || "The selected leaf texture could not be loaded.");
            console.error(`Failed to load leaf texture "${definition.label}".`, error);
            errorState.hidden = false;
            errorState.textContent = `The selected leaf texture could not be loaded: ${error.message || error}`;
          }
        );
        texture.hasAlpha = true;
        texture.gammaSpace = true;
        texture.level = 1.25;
        texture.wrapU = BABYLON.Texture.CLAMP_ADDRESSMODE;
        texture.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
        texture.anisotropicFilteringLevel = 8;
      }
      leafTextures.set(textureId, texture);
    }
    return texture;
  }

  function parseTable(text) {
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim().length);
    if (lines.length < 2) throw new Error("The selected file does not contain any branch rows.");

    const headers = lines[0].split("\t").map(value => value.trim());
    while (headers.length && !headers[headers.length - 1]) headers.pop();
    const index = new Map(headers.map((header, i) => [header, i]));
    const required = ["LinkNumber", "Length", "Diam1", "Diam2", "ConnectedTo"];
    const missing = required.filter(column => !index.has(column));
    if (missing.length) throw new Error(`Missing required TSV columns: ${missing.join(", ")}.`);

    const verticalAngleColumn = index.has("VerAng") ? "VerAng" : "VertAng";
    const angleColumn = index.has(verticalAngleColumn) && index.has("RotAng");
    if (!angleColumn) throw new Error("The TSV must include VertAng and RotAng columns to position branches in 3D.");

    const rows = [];
    const tableValues = [];
    for (let lineNumber = 1; lineNumber < lines.length; lineNumber += 1) {
      const values = lines[lineNumber].split("\t");
      const number = column => Number(values[index.get(column)]);
      const row = {
        id: number("LinkNumber"),
        length: number("Length"),
        diam1: number("Diam1"),
        diam2: number("Diam2"),
        parentId: number("ConnectedTo"),
        vertAngle: number(verticalAngleColumn),
        rotAngle: number("RotAng"),
        finStructure: index.has("FinStruc") ? number("FinStruc") : 0
      };
      if (Object.values(row).some(value => !Number.isFinite(value))) {
        throw new Error(`Invalid numeric value in TSV row ${lineNumber + 1}.`);
      }
      if (row.id <= 0 || row.length < 0 || row.diam1 < 0 || row.diam2 < 0) {
        throw new Error(`Invalid link number, length, or diameter in TSV row ${lineNumber + 1}.`);
      }
      rows.push(row);
      tableValues.push(values.slice(0, headers.length));
    }
    return { headers, rows, values: tableValues };
  }

  function renderTable() {
    const query = tableSearch.value.trim().toLocaleLowerCase();
    const matchingRows = currentTable.values.filter(values =>
      !query || values.some(value => value.toLocaleLowerCase().includes(query))
    );
    const pageCount = Math.max(1, Math.ceil(matchingRows.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const pageRows = matchingRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const headersKey = currentTable.headers.join("\0");
    if (headersKey !== renderedHeadersKey) {
      renderedHeadersKey = headersKey;
      const headerRow = document.createElement("tr");
      currentTable.headers.forEach(header => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = header;
        headerRow.append(cell);
      });
      tableHead.replaceChildren(headerRow);
    }

    const idColumn = currentTable.headers.indexOf("LinkNumber");
    const bodyFragment = document.createDocumentFragment();
    pageRows.forEach(values => {
      const row = document.createElement("tr");
      const rowId = idColumn >= 0 ? Number(values[idColumn]) : NaN;
      if (Number.isFinite(rowId)) {
        row.dataset.linkId = String(rowId);
        if (rowId === selectedBranchId) row.classList.add("is-selected");
        row.addEventListener("click", () => selectBranchSegment(rowId));
        row.addEventListener("dblclick", () => {
          selectBranchSegment(rowId);
          setActiveView("3d");
        });
      }
      currentTable.headers.forEach((_, columnIndex) => {
        const cell = document.createElement("td");
        cell.textContent = values[columnIndex] || "";
        row.append(cell);
      });
      bodyFragment.append(row);
    });
    tableBody.replaceChildren(bodyFragment);

    tableCount.textContent = `${matchingRows.length.toLocaleString()} ${matchingRows.length === 1 ? "row" : "rows"}`;
    pageStatus.textContent = `Page ${currentPage} of ${pageCount}`;
    previousPage.disabled = currentPage <= 1;
    nextPage.disabled = currentPage >= pageCount;
    tableEmpty.hidden = matchingRows.length > 0;
  }

  function loadBranchTable(parsedTable) {
    selectedBranchId = null;
    pruneHistory = [];
    originalTreeSnapshot = null;
    lastSimulatedMetrics = null;
    lastMetricsDbh = null;
    updatePruneStatusUI();
    currentTable = { headers: parsedTable.headers, values: parsedTable.values };
    orientationSeed = Number.isInteger(fbaParameters.Randseed)
      ? fbaParameters.Randseed
      : Math.floor(Math.random() * 4294967296);
    orientationSourceRows = (parsedTable.sourceRows || parsedTable.rows).map(row => ({
      id: row.id,
      length: row.length,
      diam1: row.diam1,
      diam2: row.diam2,
      parentId: row.parentId,
      finStructure: row.finStructure,
      largest: row.largest
    }));
    currentPage = 1;
    tableSearch.value = "";
    downloadTableButton.disabled = currentTable.values.length === 0;
    renderTable();
    return parsedTable.rows;
  }

  function setTableSource(sourceName) {
    currentSourceName = sourceName;
    tableSource.textContent = sourceName;
    tableSource.title = sourceName;
  }

  const parameterField = (name, label, unit = "", help = "") => ({ name, label, unit, help });
  const parameterSections = [
    {
      title: "Branching pattern",
      groups: [
        {
          title: "Branching point and stopping diameter",
          fields: [
            parameterField("AvNsub", "Number of branching", "", "Average number of branch per branching point."),
            parameterField("DMin", "Average Dmin", "cm", "Average diameter where branching stops."),
            parameterField("RangeDmin", "Range Dmin", "", "Range (highest - lowest) of Dmin.")
          ]
        },
        {
          id: "p-distribution",
          title: "How is p generated in the model?",
          fields: [
            parameterField("HowP", "How is p generated in the model?", "", "Choose non-parametric probability bins or a fitted Cauchy distribution.")
          ]
        },
        {
          id: "p-cauchy",
          title: "Cauchy distribution parameters",
          fields: [
            parameterField("LocalityP", "Locality parameter", "", "These two parameters can be obtained after fitting the p distribution by a statistical software."),
            parameterField("ScaleP", "Scale parameter", "", "These two parameters can be obtained after fitting the p distribution by a statistical software.")
          ]
        },
        {
          id: "p-nonparametric",
          title: "p probabilities (non-parametric)",
          fields: [
            parameterField("Prob1P", "Prob p < 0.5"),
            parameterField("Prob2P", "Prob 0.5 < p < 0.75"),
            parameterField("Prob3P", "Prob 0.75 < p < 0.9"),
            parameterField("Prob4P", "Prob 0.9 < p < 1.1"),
            parameterField("Prob5P", "Prob 1.1 < p < 1.25"),
            parameterField("Prob6P", "Prob p > 1.25")
          ]
        },
        {
          id: "q-nonparametric",
          title: "q distribution is non-parametric",
          fields: [
            parameterField("Prob1Q", "Prob 0.5 < q < 0.6"),
            parameterField("Prob2Q", "Prob 0.6 < q < 0.7"),
            parameterField("Prob3Q", "Prob 0.7 < q < 0.8"),
            parameterField("Prob4Q", "Prob 0.8 < q < 0.9"),
            parameterField("Prob5Q", "Prob 0.9 < q < 1.0"),
            parameterField("BranchQ", "Fixed q override", "", "Optional override; leave blank to sample q from the probabilities above.")
          ]
        }
      ]
    },
    {
      title: "Link length",
      groups: [
        {
          fields: [
            parameterField("singleLD", "Single L-D relationship", "", "Use one L-D relationship for all branch types.")
          ]
        },
        {
          title: "If yes",
          fields: [
            parameterField("Intercept", "Intercept", "cm", "Intercept (a) in the equation L=a+b*D."),
            parameterField("Slope", "Slope", "cm", "Slope (b) in the equation L=a+b*D."),
            parameterField("RangeL", "Range L", "", "Average relative deviation from the regression line.")
          ]
        },
        {
          title: "If no: class 'twig'",
          fields: [
            parameterField("InterceptTwig", "Intercept", "cm", "Length equation used for links in the twig diameter class."),
            parameterField("SlopeTwig", "Slope", "cm", "Length equation used for links in the twig diameter class."),
            parameterField("RangeLTwig", "Range L", "", "Average relative deviation from the regression line.")
          ]
        },
        {
          title: "Class 'branch'",
          fields: [
            parameterField("InterceptBranch", "Intercept", "cm", "Length equation used for links in the branch diameter class."),
            parameterField("SlopeBranch", "Slope", "cm", "Length equation used for links in the branch diameter class."),
            parameterField("RangeLBranch", "Range L", "", "Average relative deviation from the regression line.")
          ]
        },
        {
          title: "Class 'wood'",
          fields: [
            parameterField("InterceptWood", "Intercept", "cm", "Length equation used for links in the wood diameter class."),
            parameterField("SlopeWood", "Slope", "cm", "Length equation used for links in the wood diameter class."),
            parameterField("RangeLWood", "Range L", "", "Average relative deviation from the regression line.")
          ]
        }
      ]
    },
    {
      title: "Woody part",
      groups: [{
        title: "Diameter classes",
        fields: [
          parameterField("MaxDiamTwig", "Twig diameter", "cm", "Maximum diameter of links to be included as 'twig'/fine root."),
          parameterField("MaxDiamBranch", "Branch diameter", "cm", "Maximum diameter of links to be included as 'branch'/medium root.")
        ]
      }]
    },
    {
      title: "Single-tree metrics",
      groups: [{
        title: "Biomass and leaf inputs",
        fields: [
          parameterField("DWperVTwig", "Dry weight per twig volume", "g/cm³"),
          parameterField("DWperVBranch", "Dry weight per branch volume", "g/cm³"),
          parameterField("DWperVWood", "Dry weight per wood volume", "g/cm³"),
          parameterField("SLA", "Specific leaf area", "cm²/g"),
          parameterField("Areaperleaf", "Area per leaf", "cm²"),
          parameterField("MaxLAICanopy", "Maximum canopy leaf area index", "", "Used to estimate MinCrownRad.")
        ]
      }]
    },
    {
      title: "Final links",
      groups: [{
        fields: [
          parameterField("LBaretip", "Length bare tip", "cm", "Length of bare tip on final links."),
          parameterField("Dmaxfin", "D high density", "cm", "Largest stem diameter which still has maximum leaf (or fine root) density."),
          parameterField("Dzerofin", "D zero density", "cm", "Stem diameter where leaf (fine root) density reaches zero; density changes linearly between the two diameter values."),
          parameterField("Maxfindens", "Leaf density", "cm⁻¹", "Number of leaves or fine roots per cm of stem before leaf fall.")
        ]
      }]
    },
    {
      title: "Tapering coefficient with Cauchy",
      groups: [{
        fields: [
          parameterField("LocalityTC", "Locality parameter", "cm", "Tapering coefficient is the decrease in link diameter (Dproximal-Ddistal) per link length."),
          parameterField("ScaleTC", "Scale parameter", "cm", "Distribution of the tapering coefficient is assumed to follow a Cauchy distribution."),
          parameterField("Thickening", "Allow thickening", "", "Allow distal diameter to exceed proximal diameter.")
        ]
      }]
    },
    {
      title: "Main stem",
      groups: [{
        fields: [
          parameterField("InterceptStem", "Intercept", "cm", "Intercept (a) in the equation L=a+b*D specifically for the main stem."),
          parameterField("SlopeStem", "Slope", "cm", "Slope (b) in the equation L=a+b*D specifically for the main stem."),
          parameterField("RangeLStem", "Range L", "", "Average relative deviation from the regression line.")
        ]
      }]
    },
    {
      title: "Additional parameters",
      groups: [{
        fields: [
          parameterField("OrthoPlagio", "Differentiate orthotropic/plagiotropic"),
          parameterField("DLcontinuous", "Continuous diameter-length relationship")
        ]
      }]
    }
  ];
  const parameterFields = parameterSections.flatMap(section =>
    section.groups.flatMap(group => group.fields)
  );
  const checkboxParameterNames = new Set(["singleLD", "Thickening", "OrthoPlagio", "DLcontinuous"]);
  const orientationParameterNames = [
    "plagio_max_angle", "twig_angle", "ortho_bending_angle", "bending_var_angle"
  ];
  const orientationInputs = new Map(
    orientationParameterNames.map(name => [name, document.querySelector(`[name="${name}"]`)])
  );
  const minOrientationAngle = 0;
  const maxOrientationAngle = 90;

  function areParametersModified() {
    return (fbaParameters.Randseed !== null &&
      fbaParameters.Randseed !== defaultFbaParameters.Randseed) ||
      [...parameterFields.map(({ name }) => name), ...orientationParameterNames]
        .some(name => fbaParameters[name] !== defaultFbaParameters[name]);
  }

  function syncSpeciesSelectOptions(changed) {
    const showCustomOption = changed || (customSpeciesName !== null && customSpeciesName !== selectedLibrary);
    for (const select of [speciesSelect, alloSpeciesSelect]) {
      let customOption = select.querySelector(`option[value="${customSpeciesOptionValue}"]`);
      if (showCustomOption) {
        if (!customOption) {
          customOption = document.createElement("option");
          customOption.value = customSpeciesOptionValue;
          select.append(customOption);
        }
        customOption.textContent = selectedSpecies;
        select.value = customSpeciesOptionValue;
      } else {
        if (customOption) customOption.remove();
        select.value = selectedLibrary;
      }
    }
  }

  function updateParameterStatus() {
    const changed = areParametersModified();
    selectedSpecies = customSpeciesName !== null
      ? customSpeciesName
      : (changed ? `${selectedLibrary} (modified)` : selectedLibrary);
    const statusLabel = changed
      ? `${selectedSpecies} · custom`
      : (customSpeciesName !== null && customSpeciesName !== selectedLibrary
        ? `${selectedSpecies}`
        : `${selectedLibrary} library`);
    parameterCount.textContent = statusLabel;
    alloParameterCount.textContent = statusLabel;
    syncSpeciesSelectOptions(changed);
    dbhInput.min = String(Math.max(minTreeDiameterCm, fbaParameters.Dlow));
    dbhInput.max = String(Math.min(maxTreeDiameterCm, fbaParameters.Dhigh));
  }

  function syncSeedControls() {
    const seedEnabled = fbaParameters.Randseed !== null && fbaParameters.Randseed !== undefined;
    useRandomSeedInput.checked = seedEnabled;
    randomSeedInput.value = seedEnabled ? String(fbaParameters.Randseed) : "";
    randomSeedInput.disabled = !seedEnabled;
  }

  function syncSeedParameter() {
    const seedValue = randomSeedInput.value.trim();
    const previousSeed = fbaParameters.Randseed;
    fbaParameters.Randseed = useRandomSeedInput.checked && seedValue
      ? Number(seedValue)
      : null;
    if (previousSeed !== null && fbaParameters.Randseed === null) {
      orientationSeed = Math.floor(Math.random() * 4294967296);
    }
    updateParameterStatus();
  }

  function syncOrientationInputs() {
    for (const name of orientationParameterNames) {
      orientationInputs.get(name).value = String(fbaParameters[name]);
    }
  }

  function readOrientationInputs(errorElement = generatorError) {
    errorElement.hidden = true;
    for (const name of orientationParameterNames) {
      const input = orientationInputs.get(name);
      const value = input.value.trim();
      const number = Number(value);
      if (!value || !Number.isFinite(number)) {
        errorElement.textContent = `${name} must be a finite number.`;
        errorElement.hidden = false;
        input.focus();
        return false;
      }
      if (number < minOrientationAngle || number > maxOrientationAngle) {
        errorElement.textContent = `${name} must be between ${minOrientationAngle} and ${maxOrientationAngle} degrees.`;
        errorElement.hidden = false;
        input.focus();
        return false;
      }
      fbaParameters[name] = number;
    }
    updateParameterStatus();
    return true;
  }

  function syncPDistributionVisibility(mode) {
    const isCauchy = Number(mode) === 1;
    const cauchyGroup = parameterGroups.querySelector('[data-subgroup="p-cauchy"]');
    const nonParamGroup = parameterGroups.querySelector('[data-subgroup="p-nonparametric"]');
    if (cauchyGroup) cauchyGroup.hidden = !isCauchy;
    if (nonParamGroup) nonParamGroup.hidden = isCauchy;
    const switchEl = parameterGroups.querySelector('[data-switch="HowP"]');
    if (switchEl) {
      for (const button of switchEl.querySelectorAll("button[data-value]")) {
        const active = Number(button.dataset.value) === (isCauchy ? 1 : 0);
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-checked", String(active));
      }
    }
  }

  function renderParameterDialog(parameters = fbaParameters) {
    parameterGroups.replaceChildren();
    for (const section of parameterSections) {
      const group = document.createElement("section");
      group.className = "parameter-group";
      const heading = document.createElement("h3");
      heading.textContent = section.title;
      group.append(heading);
      for (const subsection of section.groups) {
        const subgroup = document.createElement("div");
        subgroup.className = "parameter-subgroup";
        if (subsection.id) subgroup.dataset.subgroup = subsection.id;
        if (subsection.title) {
          const subheading = document.createElement("h4");
          subheading.textContent = subsection.title;
          subgroup.append(subheading);
        }
        const fields = document.createElement("div");
        fields.className = subsection.id === "p-distribution"
          ? "parameter-fields parameter-fields--single"
          : (subsection.id === "p-nonparametric" || subsection.id === "q-nonparametric")
            ? "parameter-fields parameter-fields--column"
            : "parameter-fields";
        for (const field of subsection.fields) {
          if (field.name === "HowP") {
            const mode = Number(parameters.HowP) === 1 ? 1 : 0;
            const wrapper = document.createElement("div");
            wrapper.className = "parameter-field parameter-switch-field";
            const hiddenInput = document.createElement("input");
            hiddenInput.id = "parameter-HowP";
            hiddenInput.name = "HowP";
            hiddenInput.type = "hidden";
            hiddenInput.value = String(mode);

            const switchGroup = document.createElement("div");
            switchGroup.className = "parameter-switch";
            switchGroup.dataset.switch = "HowP";
            switchGroup.setAttribute("role", "radiogroup");
            switchGroup.setAttribute("aria-label", field.label);

            const options = [
              { value: 0, label: "Non-parametric" },
              { value: 1, label: "Cauchy distribution" }
            ];
            for (const option of options) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "parameter-switch-btn";
              btn.dataset.value = String(option.value);
              btn.setAttribute("role", "radio");
              btn.setAttribute("aria-checked", String(mode === option.value));
              btn.textContent = option.label;
              btn.addEventListener("click", () => {
                hiddenInput.value = String(option.value);
                syncPDistributionVisibility(option.value);
                hiddenInput.dispatchEvent(new Event("input", { bubbles: true }));
              });
              switchGroup.append(btn);
            }

            wrapper.append(hiddenInput, switchGroup);
            if (field.help) {
              const help = document.createElement("small");
              help.className = "parameter-help";
              help.textContent = field.help;
              wrapper.append(help);
            }
            fields.append(wrapper);
            continue;
          }
          if (checkboxParameterNames.has(field.name)) {
            const wrapper = document.createElement("label");
            wrapper.className = "parameter-field parameter-checkbox-field";
            wrapper.htmlFor = `parameter-${field.name}`;
            const row = document.createElement("span");
            row.className = "parameter-checkbox-row";
            const input = document.createElement("input");
            input.id = `parameter-${field.name}`;
            input.name = field.name;
            input.type = "checkbox";
            input.checked = Number(parameters[field.name]) === 1;
            const label = document.createElement("span");
            label.textContent = field.label;
            row.append(input, label);
            wrapper.append(row);
            if (field.help) {
              const help = document.createElement("small");
              help.className = "parameter-help";
              help.textContent = field.help;
              wrapper.append(help);
            }
            fields.append(wrapper);
            continue;
          }
          const wrapper = document.createElement("label");
          wrapper.className = "parameter-field";
          wrapper.htmlFor = `parameter-${field.name}`;
          const caption = document.createElement("span");
          caption.className = "parameter-caption";
          const label = document.createElement("span");
          label.textContent = field.label;
          caption.append(label);
          if (field.unit) {
            const unit = document.createElement("small");
            unit.className = "parameter-unit";
            unit.textContent = field.unit;
            caption.append(unit);
          }
          const input = document.createElement("input");
          input.id = `parameter-${field.name}`;
          input.name = field.name;
          input.type = "number";
          input.step = "any";
          input.value = parameters[field.name] === null ? "" : String(parameters[field.name] ?? "");
          if (["DWperVTwig", "DWperVBranch", "DWperVWood", "SLA", "MaxLAICanopy"].includes(field.name)) {
            input.min = "0.000001";
          } else if (field.name === "Areaperleaf") {
            input.min = "0";
          }
          if (field.name === "BranchQ") {
            input.placeholder = "Default";
          } else if (!["LocalityP", "ScaleP", "Prob1P", "Prob2P", "Prob3P", "Prob4P", "Prob5P", "Prob6P"].includes(field.name)) {
            input.required = true;
          }
          wrapper.append(caption, input);
          if (field.help) {
            const help = document.createElement("small");
            help.className = "parameter-help";
            help.textContent = field.help;
            wrapper.append(help);
          }
          fields.append(wrapper);
        }
        subgroup.append(fields);
        group.append(subgroup);
      }
      parameterGroups.append(group);
    }
    syncPDistributionVisibility(parameters.HowP);
  }

  function orientBranchRows(sourceRows, parameters, seed = parameters.Randseed) {
    const rawBranches = sourceRows.map(row => ({
      LinkNumber: row.id,
      Length: row.length / 100,
      Diam1: row.diam1 / 100,
      Diam2: row.diam2 / 100,
      ConnectedTo: row.parentId,
      FinStruc: row.finStructure,
      Largest: row.largest
    }));
    const species = getSpecies({
      speciesName: selectedSpecies,
      branches: {
        plagio_max_angle: parameters.plagio_max_angle,
        ortho_bending_angle: parameters.ortho_bending_angle,
        bending_var_angle: parameters.bending_var_angle,
        twig_angle: parameters.twig_angle
      }
    });
    const tree = constructTree(rawBranches, species, { seed }).trees[0];
    return tree.branches.map(branch => ({
      id: branch.LinkNumber,
      length: branch.Length * 100,
      diam1: branch.Diam1 * 100,
      diam2: branch.Diam2 * 100,
      parentId: branch.ConnectedTo,
      finStructure: branch.FinStruc,
      largest: branch.Largest,
      vertAngle: branch.VerAng * 180 / Math.PI,
      rotAngle: branch.RotAng * 180 / Math.PI,
      level: branch.Level
    }));
  }

  function createGeneratedBranchTable(rows, sourceRows) {
    const headers = [
      "LinkNumber", "Length", "Diam1", "Diam2", "ConnectedTo", "FinStruc",
      "Largest", "VerAng", "RotAng", "Level"
    ];
    const values = rows.map(row => [
      row.id,
      row.length,
      row.diam1,
      row.diam2,
      row.parentId,
      row.finStructure,
      row.largest,
      row.vertAngle,
      row.rotAngle,
      row.level
    ].map(value => String(value)));
    return { headers, values, rows, sourceRows };
  }

  function generateTreeRows(dbh, parameters) {
    const rawBranches = fbaBranches(dbh, parameters);
    const sourceRows = rawBranches.map(branch => ({
      id: branch.LinkNumber,
      length: branch.Length * 100,
      diam1: branch.Diam1 * 100,
      diam2: branch.Diam2 * 100,
      parentId: branch.ConnectedTo,
      finStructure: branch.FinStruc,
      largest: branch.Largest
    }));
    const rows = orientBranchRows(sourceRows, parameters);
    return createGeneratedBranchTable(rows, sourceRows);
  }

  function updateOrientationTable(rows) {
    const idColumn = currentTable.headers.indexOf("LinkNumber");
    const verticalColumn = currentTable.headers.indexOf("VerAng") >= 0
      ? currentTable.headers.indexOf("VerAng")
      : currentTable.headers.indexOf("VertAng");
    const rotationColumn = currentTable.headers.indexOf("RotAng");
    if (idColumn < 0 || verticalColumn < 0 || rotationColumn < 0) return;

    const levelColumn = currentTable.headers.indexOf("Level");
    const rowsById = new Map(rows.map(row => [row.id, row]));
    currentTable.values = currentTable.values.map(values => {
      const row = rowsById.get(Number(values[idColumn]));
      if (!row) return values;
      const updated = values.slice();
      updated[verticalColumn] = String(row.vertAngle);
      updated[rotationColumn] = String(row.rotAngle);
      if (levelColumn >= 0) updated[levelColumn] = String(row.level);
      return updated;
    });
    renderTable();
  }

  function updateCurrentBranchOrientation() {
    if (!orientationSourceRows.length) return;
    try {
      const seed = fbaParameters.Randseed ?? orientationSeed;
      const rows = orientBranchRows(orientationSourceRows, fbaParameters, seed);
      drawTree(rows, true);
      updateOrientationTable(rows);
      orientationError.hidden = true;
    } catch (error) {
      orientationError.textContent = error.message;
      orientationError.hidden = false;
    }
  }

  function disposeSelectionHighlight() {
    if (selectionHighlightMesh) {
      selectionHighlightMesh.dispose();
      selectionHighlightMesh = null;
    }
  }

  function disposeHoverHighlight() {
    if (hoverHighlightMesh) {
      hoverHighlightMesh.dispose();
      hoverHighlightMesh = null;
    }
  }

  function clearTree() {
    disposeSelectionHighlight();
    disposeHoverHighlight();
    hoveredBranchId = null;
    if (canvas) canvas.style.cursor = "";
    if (shadowGenerator) branchMeshes.forEach(mesh => shadowGenerator.removeShadowCaster(mesh));
    branchMeshes.forEach(mesh => mesh.dispose());
    branchMeshes = [];
    if (materialPalette) materialPalette.forEach(material => material.dispose());
    materialPalette = [];
    realisticBarkMaterials = [];
    segments.length = 0;
    branchesById.clear();
  }

  function updateSelectionTableHighlight() {
    viewSelected3dButton.disabled = selectedBranchId === null;
    for (const tr of tableBody.querySelectorAll("tr.is-selected")) {
      tr.classList.remove("is-selected");
    }
    if (selectedBranchId !== null) {
      const activeRow = tableBody.querySelector(`tr[data-link-id="${selectedBranchId}"]`);
      if (activeRow) activeRow.classList.add("is-selected");
    }
  }

  function collectDescendantIds(rootId, rows = activeRows) {
    const childrenByParent = new Map();
    for (const row of rows) {
      let list = childrenByParent.get(row.parentId);
      if (!list) {
        list = [];
        childrenByParent.set(row.parentId, list);
      }
      list.push(row.id);
    }
    const descendants = [];
    const queue = [rootId];
    const seen = new Set([rootId]);
    for (let i = 0; i < queue.length; i += 1) {
      const children = childrenByParent.get(queue[i]);
      if (!children) continue;
      for (const childId of children) {
        if (seen.has(childId)) continue;
        seen.add(childId);
        descendants.push(childId);
        queue.push(childId);
      }
    }
    return descendants;
  }

  function captureTreeSnapshot() {
    return {
      rows: activeRows.map(row => ({
        id: row.id,
        length: row.length,
        diam1: row.diam1,
        diam2: row.diam2,
        parentId: row.parentId,
        vertAngle: row.vertAngle,
        rotAngle: row.rotAngle,
        finStructure: row.finStructure,
        largest: row.largest,
        level: row.level
      })),
      sourceRows: orientationSourceRows.map(row => ({ ...row })),
      tableValues: currentTable.values.slice(),
      selectedBranchId
    };
  }

  function summarizeRenderedRows(rows, parameters) {
    let twigVolume = 0;
    let twigLength = 0;
    let branchVolume = 0;
    let branchLength = 0;
    let woodVolume = 0;
    let woodLength = 0;
    let finStrucTotal = 0;
    for (const row of rows) {
      const volumeCm3 = Math.PI * row.length *
        (row.diam1 ** 2 + row.diam2 ** 2 + row.diam1 * row.diam2) / 12;
      if (row.diam1 <= parameters.MaxDiamTwig) {
        twigVolume += volumeCm3;
        twigLength += row.length;
      }
      if (row.diam1 <= parameters.MaxDiamBranch) {
        branchVolume += volumeCm3;
        branchLength += row.length;
      }
      if (row.diam1 > parameters.MaxDiamBranch) {
        woodVolume += volumeCm3;
        woodLength += row.length;
      }
      finStrucTotal += Math.max(0, row.finStructure || 0);
    }
    const twigWeight = twigVolume * parameters.DWperVTwig;
    const branchWeight = branchVolume * parameters.DWperVBranch;
    const woodWeight = woodVolume * parameters.DWperVWood;
    const leafArea = finStrucTotal * parameters.Areaperleaf;
    const leafWeight = leafArea / parameters.SLA;
    const totalWeight = twigWeight + branchWeight + woodWeight + leafWeight;
    return {
      segments: rows.length,
      length: twigLength + branchLength + woodLength,
      twigWeight,
      branchWeight,
      woodWeight,
      leafArea,
      leafWeight,
      totalWeight,
      leafWeightRatio: totalWeight > 0 ? leafWeight / totalWeight : 0,
      minCrownRadiusCm: Math.sqrt(Math.max(0.1, leafArea) / (Math.PI * parameters.MaxLAICanopy))
    };
  }

  function applySimulatedMetricsToDOM(metrics) {
    const outputValues = {
      "metric-number-of-links": metricFormatter.format(metrics.Number_of_links),
      "metric-total-length": metricFormatter.format(metrics.Total_length_cm / 100),
      "metric-total-weight": metricFormatter.format(metrics.Total_weight_g / 1000),
      "metric-leaf-weight": metricFormatter.format(metrics.Leaf_weight_g / 1000),
      "metric-twig-weight": metricFormatter.format(metrics.Twig_weight_g / 1000),
      "metric-branch-weight": metricFormatter.format(metrics.Branch_weight_g / 1000),
      "metric-wood-weight": metricFormatter.format(metrics.Wood_weight_g / 1000),
      "metric-cv-links": percentFormatter.format(metrics.cv_Nlinks * 100),
      "metric-cv-length": percentFormatter.format(metrics.cv_length * 100),
      "metric-cv-weight": percentFormatter.format(metrics.cv_weight * 100),
      "metric-leaf-area": metricFormatter.format(metrics.Leafarea_cm2 / 10000),
      "metric-leaf-weight-ratio": percentFormatter.format(metrics.Leaf_weight_ratio * 100),
      "metric-min-crown-radius": metricFormatter.format(10 ** metrics.MinCrownRad)
    };
    for (const [id, value] of Object.entries(outputValues)) {
      document.getElementById(id).textContent = value;
    }
  }

  function updatePruneStatusUI() {
    const hasPrunes = pruneHistory.length > 0 && originalTreeSnapshot !== null;
    if (!hasPrunes) {
      pruneStatusBar.hidden = true;
      pruneStatusBar.removeAttribute("title");
      treeMetricsMode.hidden = true;
      metricGroupPrunedSection.hidden = true;
      metricNumberOfLinksLabel.textContent = "Mean simulated segments";
      metricTotalLengthLabel.textContent = "Mean branch length (m)";
      if (lastSimulatedMetrics) {
        hasTreeMetrics = true;
        treeMetricsDbh.textContent = `${lastMetricsDbh} cm`;
        applySimulatedMetricsToDOM(lastSimulatedMetrics);
      } else {
        hasTreeMetrics = false;
      }
      applyVisualizationSettings();
      return;
    }

    const originalStats = summarizeRenderedRows(originalTreeSnapshot.rows, fbaParameters);
    const currentStats = summarizeRenderedRows(activeRows, fbaParameters);
    const removedSegments = Math.max(0, originalStats.segments - currentStats.segments);
    const prunedWeightG = Math.max(0, originalStats.totalWeight - currentStats.totalWeight);
    const prunedLeafWeightG = Math.max(0, originalStats.leafWeight - currentStats.leafWeight);
    const prunedLengthCm = Math.max(0, originalStats.length - currentStats.length);
    const prunedPercent = originalStats.totalWeight > 0
      ? (prunedWeightG / originalStats.totalWeight) * 100
      : 0;
    const prunedWeightKg = prunedWeightG / 1000;

    pruneStatusText.textContent =
      `Pruned: ${metricFormatter.format(prunedWeightKg)} kg (${percentFormatter.format(prunedPercent)}%) · ${removedSegments.toLocaleString()} seg${removedSegments === 1 ? "" : "s"}`;
    pruneStatusBar.title =
      `${removedSegments.toLocaleString()} segments removed · ${metricFormatter.format(prunedLengthCm / 100)} m · Leaf mass removed: ${metricFormatter.format(prunedLeafWeightG / 1000)} kg`;
    pruneStatusBar.hidden = false;

    // Update Tree summary panel to reflect the pruned tree.
    hasTreeMetrics = true;
    treeMetricsError.hidden = true;
    treeMetricsMode.textContent = "Pruned";
    treeMetricsMode.hidden = false;
    metricGroupPrunedSection.hidden = false;
    metricNumberOfLinksLabel.textContent = "Remaining segments";
    metricTotalLengthLabel.textContent = "Branch length (m)";
    if (lastMetricsDbh !== null) {
      treeMetricsDbh.textContent = `${lastMetricsDbh} cm`;
    } else {
      const root = activeRows.find(row => row.parentId === 0);
      treeMetricsDbh.textContent = root ? `${metricFormatter.format(root.diam1)} cm` : "—";
    }

    const outputValues = {
      "metric-number-of-links": currentStats.segments.toLocaleString(),
      "metric-total-length": metricFormatter.format(currentStats.length / 100),
      "metric-total-weight": metricFormatter.format(currentStats.totalWeight / 1000),
      "metric-leaf-weight": metricFormatter.format(currentStats.leafWeight / 1000),
      "metric-twig-weight": metricFormatter.format(currentStats.twigWeight / 1000),
      "metric-branch-weight": metricFormatter.format(currentStats.branchWeight / 1000),
      "metric-wood-weight": metricFormatter.format(currentStats.woodWeight / 1000),
      "metric-cv-links": "—",
      "metric-cv-length": "—",
      "metric-cv-weight": "—",
      "metric-leaf-area": metricFormatter.format(currentStats.leafArea / 10000),
      "metric-leaf-weight-ratio": percentFormatter.format(currentStats.leafWeightRatio * 100),
      "metric-min-crown-radius": metricFormatter.format(currentStats.minCrownRadiusCm),
      "metric-pruned-segments": removedSegments.toLocaleString(),
      "metric-pruned-weight": metricFormatter.format(prunedWeightKg),
      "metric-pruned-percent": percentFormatter.format(prunedPercent),
      "metric-pruned-leaf-weight": metricFormatter.format(prunedLeafWeightG / 1000),
      "metric-pruned-length": metricFormatter.format(prunedLengthCm / 100),
      "metric-original-weight": metricFormatter.format(originalStats.totalWeight / 1000)
    };
    for (const [id, value] of Object.entries(outputValues)) {
      document.getElementById(id).textContent = value;
    }
    applyVisualizationSettings();
  }

  function updatePruneButtonState(segment) {
    if (!segment || segment.parentId === 0) {
      branchPruneButton.disabled = true;
      branchPruneButton.textContent = "Prune";
      branchPruneButton.title = "Cannot prune the root stem";
      return;
    }
    const descendantCount = collectDescendantIds(segment.id).length;
    const totalCount = descendantCount + 1;
    branchPruneButton.disabled = false;
    branchPruneButton.textContent = `Prune (${totalCount.toLocaleString()})`;
    branchPruneButton.title = descendantCount
      ? `Remove branch #${segment.id} and ${descendantCount.toLocaleString()} sub-branch${descendantCount === 1 ? "" : "es"}`
      : `Remove branch #${segment.id}`;
  }

  function applyTreeSnapshot(snapshot) {
    orientationSourceRows = snapshot.sourceRows.map(row => ({ ...row }));
    currentTable.values = snapshot.tableValues.slice();
    selectedBranchId = snapshot.selectedBranchId;
    renderTable();
    drawTree(snapshot.rows, true);
    updatePruneStatusUI();
  }

  function computeSegmentWeightG(row, parameters, isRoot = false) {
    const volumeCm3 = Math.PI * row.length *
      (row.diam1 ** 2 + row.diam2 ** 2 + row.diam1 * row.diam2) / 12;
    let weightG = 0;
    if (row.diam1 <= parameters.MaxDiamTwig) weightG += volumeCm3 * parameters.DWperVTwig;
    if (row.diam1 <= parameters.MaxDiamBranch) weightG += volumeCm3 * parameters.DWperVBranch;
    if (row.diam1 > parameters.MaxDiamBranch) weightG += volumeCm3 * parameters.DWperVWood;
    const finStruc = Math.max(0, row.finStructure || 0);
    if (isRoot) {
      weightG += (finStruc * parameters.FinrootL) / parameters.Specrol;
    } else {
      weightG += (finStruc * parameters.Areaperleaf) / parameters.SLA;
    }
    return weightG;
  }

  function computeWeightPrunePlan(targetPercent, region, side, rows = activeRows, isRoot = false) {
    const root = rows.find(row => row.parentId === 0);
    if (!root || rows.length <= 1) {
      return { branchCount: 0, segmentCount: 0, weightG: 0, totalWeightG: 0, actualPercent: 0, removeIds: new Set() };
    }

    const rowById = new Map();
    const childrenByParent = new Map();
    const weightsById = new Map();
    let totalWeightG = 0;
    for (const row of rows) {
      rowById.set(row.id, row);
      const w = computeSegmentWeightG(row, fbaParameters, isRoot);
      weightsById.set(row.id, w);
      totalWeightG += w;
      let children = childrenByParent.get(row.parentId);
      if (!children) {
        children = [];
        childrenByParent.set(row.parentId, children);
      }
      children.push(row);
    }

    // Identify the main stem path so pruning removes whole lateral branches without disconnecting the trunk.
    const stemIds = new Set([root.id]);
    const hasLevelData = rows.some(row => Number.isFinite(row.level));
    let currentStem = root;
    while (currentStem) {
      const children = childrenByParent.get(currentStem.id);
      if (!children || !children.length) break;
      let nextStem = null;
      if (hasLevelData) {
        nextStem = children.find(child => child.level === 1) || null;
      } else {
        nextStem = children.reduce((best, child) => (child.diam1 > best.diam1 ? child : best), children[0]);
      }
      if (!nextStem || stemIds.has(nextStem.id)) break;
      stemIds.add(nextStem.id);
      currentStem = nextStem;
    }

    const rootOrigin = root.start || BABYLON.Vector3.Zero();
    const candidates = [];
    for (const stemId of stemIds) {
      const children = childrenByParent.get(stemId);
      if (!children) continue;
      for (const child of children) {
        if (stemIds.has(child.id)) continue;
        const ids = [];
        const stack = [child.id];
        let weightG = 0;
        let sumWX = 0;
        let sumWZ = 0;
        let sumX = 0;
        let sumZ = 0;
        while (stack.length) {
          const id = stack.pop();
          const seg = rowById.get(id);
          if (!seg) continue;
          ids.push(id);
          const w = weightsById.get(id) || 0;
          weightG += w;
          const midX = ((seg.start ? seg.start.x : rootOrigin.x) + (seg.end ? seg.end.x : rootOrigin.x)) * 0.5 - rootOrigin.x;
          const midZ = ((seg.start ? seg.start.z : rootOrigin.z) + (seg.end ? seg.end.z : rootOrigin.z)) * 0.5 - rootOrigin.z;
          sumWX += midX * w;
          sumWZ += midZ * w;
          sumX += midX;
          sumZ += midZ;
          const subChildren = childrenByParent.get(id);
          if (subChildren) {
            for (const sub of subChildren) stack.push(sub.id);
          }
        }
        const relX = weightG > 0 ? sumWX / weightG : sumX / Math.max(1, ids.length);
        const relZ = weightG > 0 ? sumWZ / weightG : sumZ / Math.max(1, ids.length);
        candidates.push({
          id: child.id,
          ids,
          weightG,
          attachY: child.start ? child.start.y : 0,
          relX,
          relZ
        });
      }
    }

    if (!candidates.length || totalWeightG <= 0) {
      return { branchCount: 0, segmentCount: 0, weightG: 0, totalWeightG, actualPercent: 0, removeIds: new Set() };
    }

    if (region === "bottom") {
      candidates.sort((a, b) => a.attachY - b.attachY || a.id - b.id);
    } else if (side === "right") {
      candidates.sort((a, b) => b.relZ - a.relZ || a.id - b.id);
    } else if (side === "left") {
      candidates.sort((a, b) => a.relZ - b.relZ || a.id - b.id);
    } else if (side === "front") {
      candidates.sort((a, b) => b.relX - a.relX || a.id - b.id);
    } else {
      candidates.sort((a, b) => a.relX - b.relX || a.id - b.id);
    }

    const targetWeightG = totalWeightG * (targetPercent / 100);
    const removeIds = new Set();
    let branchCount = 0;
    let selectedWeightG = 0;

    for (const candidate of candidates) {
      if (selectedWeightG >= targetWeightG) break;
      if (branchCount > 0 && selectedWeightG + candidate.weightG > targetWeightG) {
        const overshootDiff = Math.abs(selectedWeightG + candidate.weightG - targetWeightG);
        const currentDiff = Math.abs(selectedWeightG - targetWeightG);
        if (overshootDiff > currentDiff) break;
      }
      branchCount += 1;
      selectedWeightG += candidate.weightG;
      for (const id of candidate.ids) removeIds.add(id);
    }

    return {
      branchCount,
      segmentCount: removeIds.size,
      weightG: selectedWeightG,
      totalWeightG,
      actualPercent: (selectedWeightG / totalWeightG) * 100,
      removeIds
    };
  }

  function applyBranchRemoval(removeIds) {
    if (!removeIds.size) return;
    const snapshot = captureTreeSnapshot();
    if (!originalTreeSnapshot) originalTreeSnapshot = snapshot;
    pruneHistory.push(snapshot);

    const idColumn = currentTable.headers.indexOf("LinkNumber");
    const nextRows = activeRows.filter(row => !removeIds.has(row.id));
    orientationSourceRows = orientationSourceRows.filter(row => !removeIds.has(row.id));
    if (idColumn >= 0) {
      currentTable.values = currentTable.values.filter(
        values => !removeIds.has(Number(values[idColumn]))
      );
    }
    selectedBranchId = null;
    visualizationSettings.showStructureSummary = true;
    renderTable();
    drawTree(nextRows, true);
    updatePruneStatusUI();
  }

  function pruneSelectedBranch() {
    if (selectedBranchId === null || !branchesById.has(selectedBranchId)) return;
    const segment = branchesById.get(selectedBranchId);
    if (segment.parentId === 0) return;

    const removeIds = new Set(collectDescendantIds(segment.id));
    removeIds.add(segment.id);
    applyBranchRemoval(removeIds);
  }

  function undoLastPrune() {
    if (!pruneHistory.length) return;
    const previous = pruneHistory.pop();
    if (!pruneHistory.length) originalTreeSnapshot = null;
    applyTreeSnapshot(previous);
  }

  function restoreAllBranches() {
    if (!originalTreeSnapshot) return;
    const original = originalTreeSnapshot;
    pruneHistory = [];
    originalTreeSnapshot = null;
    applyTreeSnapshot(original);
  }

  function updateBranchInspector(segment) {
    if (!segment) {
      branchInspector.hidden = true;
      branchInspectorParent.disabled = true;
      return;
    }
    branchInspectorTitle.textContent = `Branch segment #${segment.id}`;
    if (segment.parentId > 0 && branchesById.has(segment.parentId)) {
      branchInspectorParent.textContent = `#${segment.parentId}`;
      branchInspectorParent.disabled = false;
      branchInspectorParent.dataset.parentId = String(segment.parentId);
    } else {
      branchInspectorParent.textContent = segment.parentId === 0 ? "Root (0)" : String(segment.parentId);
      branchInspectorParent.disabled = true;
      delete branchInspectorParent.dataset.parentId;
    }
    branchInspectorLevel.textContent = Number.isFinite(segment.level) ? String(segment.level) : "—";
    branchInspectorLength.textContent = `${metricFormatter.format(segment.length)} cm`;
    branchInspectorDiameters.textContent = `${metricFormatter.format(segment.diam1)} → ${metricFormatter.format(segment.diam2)} cm`;
    branchInspectorAngles.textContent = `${metricFormatter.format(segment.vertAngle)}° / ${metricFormatter.format(segment.rotAngle)}°`;
    branchInspectorFinStruc.textContent = metricFormatter.format(segment.finStructure);
    updatePruneButtonState(segment);
    branchInspector.hidden = false;
  }

  function createSegmentHighlightMesh(name, segment, material, scaleFactor = 1.18) {
    if (!segment || !scene || !segment.start || !segment.end) return null;
    const rawLength = BABYLON.Vector3.Distance(segment.start, segment.end);
    if (rawLength <= 0) return null;

    const scale = treeScale;
    const length = rawLength * scale;
    const pad = Math.max(length * 0.015, 0.008);
    const mesh = BABYLON.MeshBuilder.CreateCylinder(name, {
      height: length + pad * 0.5,
      diameterBottom: Math.max(segment.diam1 * scale * scaleFactor, segment.diam1 * scale + pad),
      diameterTop: Math.max(segment.diam2 * scale * scaleFactor, segment.diam2 * scale + pad),
      tessellation: 8,
      subdivisions: 1
    }, scene);
    const scaledStart = segment.start.scale(scale);
    const scaledEnd = segment.end.scale(scale);
    const direction = scaledEnd.subtract(scaledStart).normalize();
    mesh.position = scaledStart.add(scaledEnd).scale(0.5);
    const alignment = BABYLON.Vector3.Cross(BABYLON.Axis.Y, direction);
    if (alignment.lengthSquared() < 1e-10) {
      mesh.rotationQuaternion = direction.y < 0
        ? BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X, Math.PI)
        : BABYLON.Quaternion.Identity();
    } else {
      alignment.normalize();
      mesh.rotationQuaternion = BABYLON.Quaternion.RotationAxis(
        alignment,
        Math.acos(Math.max(-1, Math.min(1, direction.y)))
      );
    }
    mesh.material = material;
    mesh.isPickable = false;
    mesh.receiveShadows = false;
    mesh.freezeWorldMatrix();
    return mesh;
  }

  function buildSelectionHighlight(segment) {
    disposeSelectionHighlight();
    if (!segment || !scene) return;
    if (!selectionHighlightMaterial) {
      selectionHighlightMaterial = new BABYLON.StandardMaterial("branch-selection-highlight", scene);
      selectionHighlightMaterial.diffuseColor = BABYLON.Color3.FromHexString("#ffbf3c");
      selectionHighlightMaterial.emissiveColor = BABYLON.Color3.FromHexString("#ffbf3c");
      selectionHighlightMaterial.specularColor = BABYLON.Color3.Black();
      selectionHighlightMaterial.disableLighting = true;
      selectionHighlightMaterial.alpha = 0.9;
      selectionHighlightMaterial.backFaceCulling = false;
    }
    selectionHighlightMesh = createSegmentHighlightMesh("branch-highlight", segment, selectionHighlightMaterial, 1.22);
  }

  function setHoveredBranch(branchId) {
    const nextId = branchId !== null && branchId !== undefined && branchesById.has(branchId)
      ? branchId
      : null;
    if (nextId === hoveredBranchId) return;
    hoveredBranchId = nextId;
    canvas.style.cursor = nextId !== null ? "pointer" : "";
    disposeHoverHighlight();
    if (nextId === null || nextId === selectedBranchId || !scene) return;
    if (!hoverHighlightMaterial) {
      hoverHighlightMaterial = new BABYLON.StandardMaterial("branch-hover-highlight", scene);
      hoverHighlightMaterial.diffuseColor = BABYLON.Color3.FromHexString("#7dd3fc");
      hoverHighlightMaterial.emissiveColor = BABYLON.Color3.FromHexString("#7dd3fc");
      hoverHighlightMaterial.specularColor = BABYLON.Color3.Black();
      hoverHighlightMaterial.disableLighting = true;
      hoverHighlightMaterial.alpha = 0.58;
      hoverHighlightMaterial.backFaceCulling = false;
    }
    hoverHighlightMesh = createSegmentHighlightMesh(
      "branch-hover-highlight",
      branchesById.get(nextId),
      hoverHighlightMaterial,
      1.16
    );
  }

  function selectBranchSegment(branchId) {
    if (hoveredBranchId !== null && branchId === hoveredBranchId) {
      disposeHoverHighlight();
    }
    if (branchId === null || branchId === undefined || !branchesById.has(branchId)) {
      selectedBranchId = null;
      disposeSelectionHighlight();
      updateBranchInspector(null);
      updateSelectionTableHighlight();
      return;
    }
    selectedBranchId = branchId;
    const segment = branchesById.get(branchId);
    buildSelectionHighlight(segment);
    updateBranchInspector(segment);
    updateSelectionTableHighlight();
  }

  function createBranchMaterial(color) {
    const material = new BABYLON.StandardMaterial(`branch-${materialPalette.length}`, scene);
    material.diffuseColor = color;
    material.specularColor = new BABYLON.Color3(0.08, 0.08, 0.06);
    material.ambientColor = color.scale(0.62);
    materialPalette.push(material);
    return material;
  }

  function renderBarkTextureChoices() {
    const options = [
      { value: "plain", label: "Plain color" },
      ...Object.entries(barkTextureDefinitions).map(([value, definition]) => ({
        value,
        label: definition.label,
        folder: definition.folder,
        prefix: definition.prefix
      }))
    ];
    for (const option of options) {
      const label = document.createElement("label");
      label.className = "bark-texture-choice";
      label.title = option.label;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "bark-texture";
      input.value = option.value;
      input.setAttribute("aria-label", option.label);
      input.checked = option.value === visualizationSettings.barkTexture;
      const sample = document.createElement("span");
      sample.className = "bark-texture-sample";
      if (option.folder) {
        const image = document.createElement("img");
        image.src = assetUrl(`./materials/bark/${option.folder}/${option.prefix}_diff_1k.jpg`);
        image.alt = "";
        sample.append(image);
      }
      label.append(input, sample);
      barkTextureChoices.append(label);
    }
  }

  function renderBackgroundStyleChoices() {
    const options = [
      { value: "white", label: "Blank white" },
      { value: "colorize", label: "Colorize" },
      { value: "realistic", label: "Realistic" }
    ];
    for (const option of options) {
      const label = document.createElement("label");
      label.className = "background-style-choice";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "background-style";
      input.value = option.value;
      input.setAttribute("aria-label", option.label);
      input.checked = option.value === visualizationSettings.background;
      const sample = document.createElement("span");
      sample.className = `background-style-sample background-style-sample--${option.value}`;
      sample.setAttribute("aria-hidden", "true");
      if (option.value === "realistic") {
        const groundImage = document.createElement("span");
        groundImage.className = "background-style-ground-image";
        sample.append(groundImage);
      }
      const caption = document.createElement("span");
      caption.className = "background-style-caption";
      caption.textContent = option.label;
      label.append(input, sample, caption);
      backgroundStyleChoices.append(label);
    }
  }

  function configureBarkTexture(texture, gammaSpace) {
    texture.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    texture.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    texture.uScale = 1;
    texture.vScale = 3;
    texture.gammaSpace = gammaSpace;
    texture.anisotropicFilteringLevel = 8;
  }

  function barkTextureUrl(textureId, suffix) {
    const definition = barkTextureDefinitions[textureId];
    return assetUrl(`./materials/bark/${definition.folder}/${definition.prefix}_${suffix}`);
  }

  function createRawTexture(data, width, height, configure, level = null, name = null) {
    const texture = BABYLON.RawTexture.CreateRGBATexture(
      data,
      width,
      height,
      scene,
      true,
      true,
      BABYLON.Texture.TRILINEAR_SAMPLINGMODE
    );
    if (name) texture.name = name;
    configure(texture, false);
    if (level !== null) texture.level = level;
    return texture;
  }

  function getBarkTextureSet(textureId) {
    let textureSet = barkTextureSets.get(textureId);
    if (!textureSet) {
      textureSet = {
        diffuse: null,
        roughness: null,
        roughnessLoading: false,
        normal: null,
        ambient: null,
        reliefLoading: false
      };
      barkTextureSets.set(textureId, textureSet);
    }
    return textureSet;
  }

  function createBarkTexture(url, gammaSpace, onError, textureId) {
    let texture;
    texture = new BABYLON.Texture(
      url,
      scene,
      false,
      false,
      BABYLON.Texture.TRILINEAR_SAMPLINGMODE,
      null,
      (message, exception) => {
        onError(texture);
        if (visualizationSettings.barkTexture !== textureId) return;
        const error = exception || new Error(message || "The bark texture could not be loaded.");
        reportBarkTextureError(error, textureId);
      }
    );
    configureBarkTexture(texture, gammaSpace);
    return texture;
  }

  function createRealisticBarkMaterial(tintColor = null) {
    const textureId = visualizationSettings.barkTexture;
    const definition = barkTextureDefinitions[textureId];
    const textureSet = getBarkTextureSet(textureId);
    const material = new BABYLON.PBRMaterial("realistic-bark-material", scene);
    const barkColor = BABYLON.Color3.FromHexString("#f0c18f");
    material.albedoColor = tintColor
      ? BABYLON.Color3.Lerp(barkColor, tintColor, 0.9)
      : barkColor;
    material.metallic = 0;
    material.roughness = 0.7;
    material.specularIntensity = 0.55;
    material.forceIrradianceInFragment = true;
    materialPalette.push(material);
    realisticBarkMaterials.push(material);

    if (!textureSet.diffuse) {
      textureSet.diffuse = createBarkTexture(
        barkTextureUrl(textureId, "diff_1k.jpg"),
        true,
        texture => {
          if (textureSet.diffuse === texture) textureSet.diffuse = null;
          realisticBarkMaterials.forEach(activeMaterial => {
            if (activeMaterial.albedoTexture === texture) activeMaterial.albedoTexture = null;
          });
        },
        textureId
      );
      textureSet.diffuse.level = 1.4;
    }
    if (definition.roughnessExtension === "exr") {
      loadBarkRoughnessTexture(textureId, textureSet);
    } else if (!textureSet.roughness) {
      textureSet.roughness = createBarkTexture(
        barkTextureUrl(textureId, `rough_1k.${definition.roughnessExtension}`),
        false,
        texture => {
          if (textureSet.roughness === texture) textureSet.roughness = null;
          realisticBarkMaterials.forEach(activeMaterial => {
            if (activeMaterial.metallicTexture === texture) activeMaterial.metallicTexture = null;
          });
        },
        textureId
      );
    }
    material.albedoTexture = textureSet.diffuse;
    material.metallicTexture = textureSet.roughness;
    material.useRoughnessFromMetallicTextureAlpha = false;
    material.useRoughnessFromMetallicTextureGreen = true;
    material.useMetallnessFromMetallicTextureBlue = false;
    material.useAmbientOcclusionFromMetallicTextureRed = false;
    if (textureSet.normal) material.bumpTexture = textureSet.normal;
    if (textureSet.ambient) {
      material.ambientTexture = textureSet.ambient;
      material.useAmbientInGrayScale = true;
      material.ambientTextureStrength = 0.9;
    }
    loadBarkReliefMaps(textureId, textureSet);
    return material;
  }

  function loadBarkRoughnessTexture(textureId, textureSet) {
    if (textureSet.roughness || textureSet.roughnessLoading) return;
    textureSet.roughnessLoading = true;
    const roughnessUrl = barkTextureUrl(textureId, "rough_1k.exr");
    loadDwaaExrRGBA(roughnessUrl)
      .then(({ width, height, data }) => {
        textureSet.roughnessLoading = false;
        if (scene.isDisposed) return;
        textureSet.roughness = createRawTexture(data, width, height, configureBarkTexture, null, roughnessUrl);
        if (visualizationSettings.barkTexture === textureId) {
          realisticBarkMaterials.forEach(activeMaterial => {
            activeMaterial.metallicTexture = textureSet.roughness;
          });
        }
      })
      .catch(error => {
        textureSet.roughnessLoading = false;
        reportBarkTextureError(error, textureId);
      });
  }

  function loadBarkReliefMaps(textureId, textureSet) {
    if (textureSet.reliefLoading || textureSet.normal) return;
    textureSet.reliefLoading = true;
    const normalUrl = barkTextureUrl(textureId, "nor_gl_1k.exr");
    const displacementUrl = barkTextureUrl(textureId, "disp_1k.png");
    loadReliefMaps(normalUrl, displacementUrl, { heightNormalStrength: 4.5, aoContrast: 1.65 })
      .then(({ width, height, normalData, aoData }) => {
        textureSet.reliefLoading = false;
        if (scene.isDisposed) return;
        textureSet.normal = createRawTexture(normalData, width, height, configureBarkTexture, 2.1);
        textureSet.ambient = createRawTexture(aoData, width, height, configureBarkTexture);
        if (visualizationSettings.barkTexture === textureId) {
          realisticBarkMaterials.forEach(activeMaterial => {
            activeMaterial.bumpTexture = textureSet.normal;
            activeMaterial.invertNormalMapX = true;
            activeMaterial.invertNormalMapY = true;
            activeMaterial.useParallax = false;
            activeMaterial.useParallaxOcclusion = false;
            activeMaterial.ambientTexture = textureSet.ambient;
            activeMaterial.useAmbientInGrayScale = true;
            activeMaterial.ambientTextureStrength = 0.9;
          });
        }
      })
      .catch(error => {
        textureSet.reliefLoading = false;
        reportBarkTextureError(error, textureId);
      });
  }

  function reportBarkTextureError(error, textureId) {
    if (visualizationSettings.barkTexture !== textureId) return;
    console.error(`Failed to load bark texture "${barkTextureDefinitions[textureId].label}".`, error);
    errorState.hidden = false;
    errorState.textContent = `The selected bark texture could not be loaded: ${error.message || error}`;
  }

  function createLeafRandom(seed) {
    if (seed === null || seed === undefined) return Math.random;
    let state = (Number(seed) ^ 0x9e3779b9) >>> 0;
    if (state === 0) state = 0x6d2b79f5;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  function getLeafTextureAspect(textureId) {
    const option = leafTextureChoices.querySelector(`input[value="${textureId}"]`);
    const image = option && option.parentElement.querySelector("img");
    if (!image || !image.complete || !image.naturalWidth || !image.naturalHeight) {
      throw new Error("The selected leaf image is not ready yet. Try applying the texture again.");
    }
    return image.naturalWidth / image.naturalHeight;
  }

  function waitForLeafTextureImage(textureId) {
    const option = leafTextureChoices.querySelector(`input[value="${textureId}"]`);
    const image = option && option.parentElement.querySelector("img");
    if (!image) return Promise.reject(new Error("The selected leaf image could not be found."));
    if (image.complete) {
      return image.naturalWidth && image.naturalHeight
        ? Promise.resolve()
        : Promise.reject(new Error("The selected leaf image could not be loaded."));
    }
    return new Promise((resolve, reject) => {
      image.addEventListener("load", () => resolve(), { once: true });
      image.addEventListener("error", () => reject(new Error("The selected leaf image could not be loaded.")), { once: true });
    });
  }

  function createLeaves(rows, scale, seed) {
    if (!showLeavesInput.checked) return 0;
    const leafCount = rows.reduce((total, row) =>
      total + Math.max(0, Math.round(row.finStructure)), 0
    );
    if (leafCount === 0) return 0;
    const random = createLeafRandom(seed);

    const useLeafTexture = visualizationSettings.leafTexture !== "natural";
    const leafColor = BABYLON.Color3.FromHexString("#657d42");
    const material = new BABYLON.StandardMaterial("leaf-material", scene);
    material.diffuseColor = useLeafTexture ? BABYLON.Color3.White() : leafColor.scale(1.1);
    material.ambientColor = useLeafTexture
      ? new BABYLON.Color3(0.48, 0.52, 0.38)
      : material.diffuseColor.scale(0.5);
    material.emissiveColor = useLeafTexture
      ? new BABYLON.Color3(0.28, 0.34, 0.17)
      : leafColor.scale(0.32);
    material.specularColor = useLeafTexture
      ? new BABYLON.Color3(0.09, 0.11, 0.06)
      : new BABYLON.Color3(0.05, 0.06, 0.03);
    material.specularPower = useLeafTexture ? 26 : 20;
    material.twoSidedLighting = true;
    if (useLeafTexture) {
      const leafTexture = getLeafTexture(visualizationSettings.leafTexture);
      material.diffuseTexture = leafTexture;
      material.emissiveTexture = leafTexture;
      material.useAlphaFromDiffuseTexture = true;
      material.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST;
      material.alphaCutOff = leafAlphaCutoff;
    }
    materialPalette.push(material);

    const mesh = new BABYLON.Mesh("leaf-instances", scene);
    let leafGeometry;
    let leafTextureAspect = 1;
    try {
      if (useLeafTexture) {
        leafTextureAspect = getLeafTextureAspect(visualizationSettings.leafTexture);
        leafGeometry = new BABYLON.VertexData();
        leafGeometry.positions = [
          -0.5, -0.5, 0,
          0.5, -0.5, 0,
          0.5, 0.5, 0,
          -0.5, 0.5, 0
        ];
        leafGeometry.indices = [0, 1, 2, 0, 2, 3];
        leafGeometry.uvs = [0, 1, 0, 0, 1, 0, 1, 1];
        leafGeometry.normals = [];
        BABYLON.VertexData.ComputeNormals(leafGeometry.positions, leafGeometry.indices, leafGeometry.normals);
      } else {
        leafGeometry = new BABYLON.VertexData();
        leafGeometry.positions = [
          -0.5, 0, 0,
          0, -0.42, 0,
          0.5, 0, 0,
          0, 0.42, 0,
          0, 0, 0
        ];
        leafGeometry.indices = [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4];
        leafGeometry.normals = [];
        BABYLON.VertexData.ComputeNormals(leafGeometry.positions, leafGeometry.indices, leafGeometry.normals);
      }
    } catch (error) {
      mesh.dispose();
      material.dispose();
      materialPalette.pop();
      console.error("Failed to prepare the selected leaf texture.", error);
      errorState.hidden = false;
      errorState.textContent = error.message || "The selected leaf texture could not be prepared.";
      return 0;
    }
    leafGeometry.applyToMesh(mesh);
    mesh.material = material;
    mesh.isPickable = false;
    mesh.receiveShadows = false;
    material.backFaceCulling = false;

    const leafLength = leafSizeInput.valueAsNumber * scale;
    const leafWidth = useLeafTexture ? leafLength * leafTextureAspect : leafLength * 0.36;
    const matrices = new Float32Array(leafCount * 16);
    const colors = new Float32Array(leafCount * 4);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const scratchVector = new BABYLON.Vector3();
    const scratchDirection = new BABYLON.Vector3();
    const scratchSide = new BABYLON.Vector3();
    const scratchOtherSide = new BABYLON.Vector3();
    const scratchRadial = new BABYLON.Vector3();
    const scratchPosition = new BABYLON.Vector3();
    const scratchScale = new BABYLON.Vector3();
    const scratchTemp = new BABYLON.Vector3();
    const scratchRotation = new BABYLON.Quaternion();
    const scratchMatrix = new BABYLON.Matrix();
    const minLeafBound = new BABYLON.Vector3(Infinity, Infinity, Infinity);
    const maxLeafBound = new BABYLON.Vector3(-Infinity, -Infinity, -Infinity);
    let instanceIndex = 0;

    for (const row of rows) {
      const count = Math.max(0, Math.round(row.finStructure));
      if (!count) continue;
      row.end.subtractToRef(row.start, scratchVector);
      const rawLength = scratchVector.length();
      if (rawLength === 0) {
        scratchDirection.copyFrom(BABYLON.Axis.Y);
      } else {
        scratchVector.scaleToRef(1 / rawLength, scratchDirection);
      }
      const reference = Math.abs(scratchDirection.y) < 0.9
        ? BABYLON.Axis.Y
        : BABYLON.Axis.X;
      BABYLON.Vector3.CrossToRef(scratchDirection, reference, scratchSide);
      scratchSide.normalize();
      BABYLON.Vector3.CrossToRef(scratchDirection, scratchSide, scratchOtherSide);
      scratchOtherSide.normalize();
      const branchRadius = Math.max(row.diam1, row.diam2, 0) * scale * 0.55;
      const segmentLength = rawLength * scale;
      const endMargin = Math.min(segmentLength * 0.16, leafLength * 0.8);
      const usableLength = Math.max(0, segmentLength - endMargin * 2);
      const baseYaw = Math.atan2(scratchDirection.x, scratchDirection.z);
      const basePitch = Math.asin(Math.max(-1, Math.min(1, scratchDirection.y)));
      const phase = (row.id * goldenAngle) % (Math.PI * 2);

      for (let index = 0; index < count; index += 1) {
        const angle = phase + index * goldenAngle + (random() - 0.5) * 0.24;
        scratchSide.scaleToRef(Math.cos(angle), scratchRadial);
        scratchOtherSide.scaleToRef(Math.sin(angle), scratchTemp);
        scratchRadial.addInPlace(scratchTemp);
        const radialDistance = branchRadius + leafLength * (0.8 + random() * 1.2);
        const along = segmentLength > 0
          ? (endMargin + ((index + 0.5 + (random() - 0.5) * 0.4) / count) * usableLength) / segmentLength
          : 0;
        scratchVector.scaleToRef(along, scratchPosition);
        scratchPosition.addInPlace(row.start);
        scratchPosition.scaleInPlace(scale);
        scratchRadial.scaleToRef(radialDistance, scratchTemp);
        scratchPosition.addInPlace(scratchTemp);
        const lengthVariation = 0.55 + random() * 0.9;
        const widthVariation = useLeafTexture ? lengthVariation : 0.65 + random() * 0.7;
        const scaleX = leafLength * lengthVariation;
        const scaleY = leafWidth * widthVariation;
        const pad = Math.max(scaleX, scaleY) * 0.5;
        if (scratchPosition.x - pad < minLeafBound.x) minLeafBound.x = scratchPosition.x - pad;
        if (scratchPosition.y - pad < minLeafBound.y) minLeafBound.y = scratchPosition.y - pad;
        if (scratchPosition.z - pad < minLeafBound.z) minLeafBound.z = scratchPosition.z - pad;
        if (scratchPosition.x + pad > maxLeafBound.x) maxLeafBound.x = scratchPosition.x + pad;
        if (scratchPosition.y + pad > maxLeafBound.y) maxLeafBound.y = scratchPosition.y + pad;
        if (scratchPosition.z + pad > maxLeafBound.z) maxLeafBound.z = scratchPosition.z + pad;
        BABYLON.Quaternion.RotationYawPitchRollToRef(
          baseYaw + angle,
          basePitch + (index % 3 - 1) * 0.18,
          angle,
          scratchRotation
        );
        scratchScale.set(
          scaleX,
          scaleY,
          leafLength * 0.035 * lengthVariation
        );
        BABYLON.Matrix.ComposeToRef(scratchScale, scratchRotation, scratchPosition, scratchMatrix);
        scratchMatrix.copyToArray(matrices, instanceIndex * 16);
        const colorOffset = instanceIndex * 4;
        colors[colorOffset] = 0.86 + random() * 0.24;
        colors[colorOffset + 1] = 0.88 + random() * 0.24;
        colors[colorOffset + 2] = 0.78 + random() * 0.22;
        colors[colorOffset + 3] = 1;
        instanceIndex += 1;
      }
    }

    if (instanceIndex) {
      mesh.thinInstanceSetBuffer(
        "matrix",
        instanceIndex === leafCount ? matrices : matrices.subarray(0, instanceIndex * 16),
        16,
        true
      );
      mesh.thinInstanceSetBuffer(
        "color",
        instanceIndex === leafCount ? colors : colors.subarray(0, instanceIndex * 4),
        4,
        true
      );
      mesh.hasVertexAlpha = false;
      mesh.thinInstanceCount = instanceIndex;
      mesh.thinInstanceEnablePicking = false;
      mesh.setBoundingInfo(new BABYLON.BoundingInfo(minLeafBound, maxLeafBound));
      mesh.freezeWorldMatrix();
      if (shadowGenerator) shadowGenerator.addShadowCaster(mesh, false);
      branchMeshes.push(mesh);
    } else {
      mesh.dispose();
      material.dispose();
      materialPalette.pop();
    }
    return instanceIndex;
  }

  function normalizedClass(value, min, max, logarithmic) {
    if (max <= min) return 0.5;
    if (logarithmic) {
      const safeMin = Math.max(min, Number.MIN_VALUE);
      const safeValue = Math.max(value, safeMin);
      return (Math.log(safeValue) - Math.log(safeMin)) / (Math.log(max) - Math.log(safeMin));
    }
    return (value - min) / (max - min);
  }

  function materialIndexForSegment(row, colorStats) {
    if (visualizationSettings.barkTexture !== "plain" && showLeavesInput.checked) {
      return 0;
    }
    if (!showLeavesInput.checked && row.finStructure > 0) {
      const ratio = normalizedClass(row.finStructure, colorStats.minFinStructure, colorStats.maxFinStructure, false);
      return 5 + classIndex(ratio);
    }
    const diameter = (row.diam1 + row.diam2) / 2;
    const ratio = 1 - normalizedClass(diameter, colorStats.minDiameter, colorStats.maxDiameter, true);
    return classIndex(ratio);
  }

  function classIndex(ratio) {
    const classCount = showLeavesInput.checked ? materialPalette.length : 5;
    return Math.min(classCount - 1, Math.floor(Math.max(0, Math.min(1, ratio)) * classCount));
  }

  function calculateTree(rows) {
    const bounds = {
      min: new BABYLON.Vector3(Infinity, Infinity, Infinity),
      max: new BABYLON.Vector3(-Infinity, -Infinity, -Infinity)
    };
    let minDiameter = Infinity;
    let maxDiameter = -Infinity;
    let minFinStructure = Infinity;
    let maxFinStructure = -Infinity;
    let hasRoot = false;

    for (const row of rows) {
      if (row.parentId === 0) {
        if (branchesById.size !== 0) throw new Error("The branch table must contain exactly one root link.");
        hasRoot = true;
        row.start = BABYLON.Vector3.Zero();
      } else {
        const parent = branchesById.get(row.parentId);
        if (!parent) throw new Error(`Link ${row.id} refers to missing or later parent ${row.parentId}.`);
        row.start = parent.end.clone();
      }
      if (branchesById.has(row.id)) throw new Error(`Duplicate link number ${row.id}.`);

      const vertical = BABYLON.Tools.ToRadians(row.vertAngle);
      const rotation = BABYLON.Tools.ToRadians(row.rotAngle);
      const direction = new BABYLON.Vector3(
        -Math.sin(vertical) * Math.cos(rotation),
        Math.cos(vertical),
        Math.sin(vertical) * Math.sin(rotation)
      );
      row.end = row.start.add(direction.scale(row.length));
      branchesById.set(row.id, row);
      segments.push(row);

      const diameter = (row.diam1 + row.diam2) / 2;
      if (diameter > 0 && diameter < minDiameter) minDiameter = diameter;
      if (diameter > maxDiameter) maxDiameter = diameter;
      if (row.finStructure < minFinStructure) minFinStructure = row.finStructure;
      if (row.finStructure > maxFinStructure) maxFinStructure = row.finStructure;

      bounds.min = BABYLON.Vector3.Minimize(bounds.min, row.start);
      bounds.max = BABYLON.Vector3.Maximize(bounds.max, row.start);
      bounds.min = BABYLON.Vector3.Minimize(bounds.min, row.end);
      bounds.max = BABYLON.Vector3.Maximize(bounds.max, row.end);
    }

    if (!hasRoot) {
      throw new Error("The branch table does not contain a root link (ConnectedTo = 0).");
    }
    return {
      bounds,
      minDiameter: Number.isFinite(minDiameter) ? minDiameter : 0,
      maxDiameter: Number.isFinite(maxDiameter) ? maxDiameter : 0,
      minFinStructure: Number.isFinite(minFinStructure) ? minFinStructure : 0,
      maxFinStructure: Number.isFinite(maxFinStructure) ? maxFinStructure : 0
    };
  }

  function applyVisualizationSettings() {
    treeMetrics.hidden = !hasTreeMetrics || !visualizationSettings.showStructureSummary;
    const isLight = visualizationSettings.background === "white";
    treeMetrics.classList.toggle("is-light-background", isLight);
    branchInspector.classList.toggle("is-light-background", isLight);
    pruneStatusBar.classList.toggle("is-light-background", isLight);
    treeMetricsPin.hidden = !hasTreeMetrics || !visualizationSettings.showStructureSummary;
    treeMetricsShow.hidden = !hasTreeMetrics || visualizationSettings.showStructureSummary;
    treeMetricsShow.setAttribute("aria-expanded", String(visualizationSettings.showStructureSummary));
    treeMetricsPin.setAttribute("aria-pressed", String(treeSummaryPinned));
    const pinLabel = treeSummaryPinned ? "Unpin tree summary" : "Pin tree summary";
    treeMetricsPin.setAttribute("aria-label", pinLabel);
    treeMetricsPin.title = pinLabel;
    treeMetricsPin.classList.toggle("is-pinned", treeSummaryPinned);
    if (!scene) return;
    const useRealisticBackground = visualizationSettings.background === "realistic";
    let backgroundColor;
    let groundColor;
    let gridColor;
    let gridAlpha;
    if (visualizationSettings.background === "white") {
      backgroundColor = new BABYLON.Color4(0.98, 0.98, 0.98, 1);
      groundColor = BABYLON.Color3.FromHexString("#f4f4f1");
      gridColor = BABYLON.Color3.FromHexString("#87928a");
      gridAlpha = 0.45;
    } else if (useRealisticBackground) {
      backgroundColor = new BABYLON.Color4(0.72, 0.84, 0.91, 1);
      groundColor = BABYLON.Color3.White();
      gridColor = BABYLON.Color3.FromHexString("#89927e");
      gridAlpha = 0.4;
    } else {
      backgroundColor = new BABYLON.Color4(0.075, 0.12, 0.085, 1);
      groundColor = new BABYLON.Color3(0.10, 0.16, 0.11);
      gridColor = BABYLON.Color3.FromHexString("#a6bd91");
      gridAlpha = 0.36;
    }

    scene.clearColor = backgroundColor;
    if (useRealisticBackground) {
      scene.fogEnabled = true;
      scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
      scene.fogColor = new BABYLON.Color3(0.64, 0.65, 0.67);
      scene.fogStart = 3500;
      scene.fogEnd = 8500;
      if (realisticSkybox) {
        realisticSkybox.setEnabled(true);
        scene.environmentTexture = realisticEnvironmentTexture;
        scene.environmentIntensity = 1;
      } else {
        loadRealisticBackground();
      }
    } else {
      if (realisticSkybox) realisticSkybox.setEnabled(false);
      if (scene.environmentTexture === realisticEnvironmentTexture) scene.environmentTexture = null;
      scene.fogEnabled = false;
      if (errorState.textContent.startsWith("The realistic ")) {
        errorState.hidden = true;
      }
    }
    if (groundMaterial) {
      groundMaterial.albedoColor = groundColor;
      groundMaterial.alpha = 1;
      if (useRealisticBackground) {
        applyRealisticGroundTextures();
      } else {
        groundMaterial.albedoTexture = null;
        groundMaterial.metallicTexture = null;
        groundMaterial.bumpTexture = null;
        groundMaterial.ambientTexture = null;
      }
    }
    if (groundGrid) {
      groundGrid.color = gridColor;
      groundGrid.alpha = gridAlpha;
      groundGrid.setEnabled(visualizationSettings.groundGrid);
    }
  }

  function configureGroundTexture(texture, gammaSpace) {
    texture.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    texture.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    texture.uScale = groundTextureRepeat;
    texture.vScale = groundTextureRepeat;
    texture.gammaSpace = gammaSpace;
    texture.anisotropicFilteringLevel = 8;
  }

  function createRealisticGroundTexture(url, gammaSpace, onError) {
    let texture;
    texture = new BABYLON.Texture(
      url,
      scene,
      false,
      false,
      BABYLON.Texture.TRILINEAR_SAMPLINGMODE,
      null,
      (message, exception) => {
        onError(texture);
        if (visualizationSettings.background !== "realistic") return;
        const error = exception || new Error(message || "The ground texture could not be loaded.");
        console.error(`Failed to load realistic ground texture ${url}.`, error);
        errorState.hidden = false;
        errorState.textContent = `The realistic ground texture could not be loaded: ${error.message || error}`;
      }
    );
    configureGroundTexture(texture, gammaSpace);
    return texture;
  }

  function applyRealisticGroundTextures() {
    if (!groundDiffuseTexture) {
      groundDiffuseTexture = createRealisticGroundTexture(
        assetUrl("./materials/grass_ground_textures/grass_ground_diff_1k.jpg"),
        true,
        texture => {
          if (groundDiffuseTexture === texture) groundDiffuseTexture = null;
          if (groundMaterial && groundMaterial.albedoTexture === texture) groundMaterial.albedoTexture = null;
        }
      );
    }
    loadRealisticGroundRoughnessTexture();
    configureGroundTexture(groundDiffuseTexture, true);
    if (groundRoughnessTexture) configureGroundTexture(groundRoughnessTexture, false);
    if (groundNormalTexture) configureGroundTexture(groundNormalTexture, false);
    if (groundAmbientTexture) configureGroundTexture(groundAmbientTexture, false);
    groundMaterial.albedoTexture = groundDiffuseTexture;
    groundMaterial.metallicTexture = groundRoughnessTexture;
    groundMaterial.useRoughnessFromMetallicTextureAlpha = false;
    groundMaterial.useRoughnessFromMetallicTextureGreen = true;
    groundMaterial.useMetallnessFromMetallicTextureBlue = false;
    groundMaterial.useAmbientOcclusionFromMetallicTextureRed = false;
    groundMaterial.bumpTexture = groundNormalTexture;
    groundMaterial.ambientTexture = groundAmbientTexture;
    loadRealisticGroundReliefMaps();
  }

  function loadRealisticGroundRoughnessTexture() {
    if (groundRoughnessLoading || groundRoughnessTexture) return;
    groundRoughnessLoading = true;
    const roughnessUrl = assetUrl("./materials/grass_ground_textures/grass_ground_rough_1k.exr");
    loadDwaaExrRGBA(roughnessUrl)
      .then(({ width, height, data }) => {
        groundRoughnessLoading = false;
        if (scene.isDisposed) return;
        groundRoughnessTexture = createRawTexture(data, width, height, configureGroundTexture);
        if (groundMaterial && visualizationSettings.background === "realistic") {
          groundMaterial.metallicTexture = groundRoughnessTexture;
        }
      })
      .catch(error => {
        groundRoughnessLoading = false;
        reportRealisticGroundTextureError(error);
      });
  }

  function loadRealisticGroundReliefMaps() {
    if (groundReliefLoading || groundNormalTexture) return;
    groundReliefLoading = true;
    const normalUrl = assetUrl("./materials/grass_ground_textures/grass_ground_nor_gl_1k.exr");
    const displacementUrl = assetUrl("./materials/grass_ground_textures/grass_ground_disp_1k.png");
    loadReliefMaps(normalUrl, displacementUrl, { heightNormalStrength: 4.5, aoContrast: 1.65 })
      .then(({ width, height, normalData, aoData }) => {
        groundReliefLoading = false;
        if (scene.isDisposed) return;
        groundNormalTexture = createRawTexture(normalData, width, height, configureGroundTexture, 2.5);
        groundAmbientTexture = createRawTexture(aoData, width, height, configureGroundTexture);
        if (visualizationSettings.background === "realistic") {
          groundMaterial.bumpTexture = groundNormalTexture;
          groundMaterial.invertNormalMapX = true;
          groundMaterial.invertNormalMapY = true;
          groundMaterial.useParallax = false;
          groundMaterial.useParallaxOcclusion = false;
          groundMaterial.ambientTexture = groundAmbientTexture;
          groundMaterial.useAmbientInGrayScale = true;
          groundMaterial.ambientTextureStrength = 1;
          groundMaterial.forceIrradianceInFragment = true;
        }
      })
      .catch(error => {
        groundReliefLoading = false;
        reportRealisticGroundTextureError(error);
      });
  }

  function reportRealisticGroundTextureError(error) {
    if (visualizationSettings.background !== "realistic") return;
    console.error("Failed to load realistic ground textures.", error);
    errorState.hidden = false;
    errorState.textContent = `The realistic ground texture could not be loaded: ${error.message || error}`;
  }

  function loadRealisticBackground() {
    if (realisticEnvironmentLoading || realisticSkybox) return;
    realisticEnvironmentLoading = true;
    try {
      realisticEnvironmentTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(
        assetUrl("./materials/country.env"),
        scene
      );
      realisticSkyTexture = new BABYLON.EXRCubeTexture(
        assetUrl("./materials/kloofendal_48d_partly_cloudy_puresky_1k.exr"),
        scene,
        256,
        false,
        true,
        false,
        false,
        () => {
          realisticEnvironmentLoading = false;
          try {
            realisticSkybox = scene.createDefaultSkybox(realisticSkyTexture, true, 1000, 0);
            if (!realisticSkybox) throw new Error("Babylon.js could not create the realistic skybox.");
            realisticSkybox.isPickable = false;
            realisticSkybox.setEnabled(visualizationSettings.background === "realistic");
            if (visualizationSettings.background === "realistic") {
              scene.environmentTexture = realisticEnvironmentTexture;
              scene.environmentIntensity = 1;
              scene.fogEnabled = true;
              scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
              scene.fogColor = new BABYLON.Color3(0.64, 0.65, 0.67);
              scene.fogStart = 3500;
              scene.fogEnd = 8500;
            } else {
              scene.environmentTexture = null;
              scene.fogEnabled = false;
            }
          } catch (error) {
            if (realisticEnvironmentTexture) realisticEnvironmentTexture.dispose();
            realisticEnvironmentTexture = null;
            if (realisticSkybox) realisticSkybox.dispose();
            realisticSkybox = null;
            if (realisticSkyTexture) realisticSkyTexture.dispose();
            realisticSkyTexture = null;
            scene.environmentTexture = null;
            reportRealisticBackgroundError(error);
          }
        },
        (message, exception) => {
          realisticEnvironmentLoading = false;
          if (realisticEnvironmentTexture) realisticEnvironmentTexture.dispose();
          realisticEnvironmentTexture = null;
          if (realisticSkyTexture) realisticSkyTexture.dispose();
          realisticSkyTexture = null;
          scene.environmentTexture = null;
          reportRealisticBackgroundError(exception || new Error(message || "The environment file could not be loaded."));
        }
      );
    } catch (error) {
      realisticEnvironmentLoading = false;
      if (realisticEnvironmentTexture) realisticEnvironmentTexture.dispose();
      realisticEnvironmentTexture = null;
      realisticSkyTexture = null;
      reportRealisticBackgroundError(error);
    }
  }

  function reportRealisticBackgroundError(error) {
    if (visualizationSettings.background !== "realistic") return;
    console.error("Failed to load the realistic background environment.", error);
    errorState.hidden = false;
    errorState.textContent = `The realistic background could not be loaded: ${error.message || error}`;
  }

  function addGround(bounds) {
    if (ground) ground.dispose();
    if (groundGrid) groundGrid.dispose();
    const rootBase = segments.find(segment => segment.parentId === 0)?.start;
    const planeY = (rootBase ? rootBase.y : bounds.min.y) * treeScale;
    const centerX = (rootBase ? rootBase.x : (bounds.min.x + bounds.max.x) / 2) * treeScale;
    const centerZ = (rootBase ? rootBase.z : (bounds.min.z + bounds.max.z) / 2) * treeScale;
    const crownRadius = rootBase
      ? Math.max(
        Math.abs(bounds.min.x - rootBase.x),
        Math.abs(bounds.max.x - rootBase.x),
        Math.abs(bounds.min.z - rootBase.z),
        Math.abs(bounds.max.z - rootBase.z)
      ) * treeScale
      : Math.max(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z) * treeScale / 2;
    const gridStep = 100 * treeScale;
    const groundHalfSize = crownRadius + Math.max(crownRadius, gridStep * 2);
    const gridDivisions = Math.max(2, Math.ceil((2 * groundHalfSize) / gridStep));
    const gridSize = gridDivisions * gridStep;
    const gridHalfSize = gridSize / 2;
    ground = BABYLON.MeshBuilder.CreateGround("ground", {
      width: gridSize,
      height: gridSize,
      subdivisions: 1
    }, scene);
    ground.position.set(centerX, planeY, centerZ);
    ground.receiveShadows = true;
    const gridY = planeY + Math.max(gridSize * 0.001, 0.002);
    const gridLines = [];
    for (let index = 0; index <= gridDivisions; index += 1) {
      const offset = -gridHalfSize + index * gridStep;
      gridLines.push([
        new BABYLON.Vector3(centerX + offset, gridY, centerZ - gridHalfSize),
        new BABYLON.Vector3(centerX + offset, gridY, centerZ + gridHalfSize)
      ]);
      gridLines.push([
        new BABYLON.Vector3(centerX - gridHalfSize, gridY, centerZ + offset),
        new BABYLON.Vector3(centerX + gridHalfSize, gridY, centerZ + offset)
      ]);
    }
    groundGrid = BABYLON.MeshBuilder.CreateLineSystem("ground-grid", { lines: gridLines }, scene);
    groundGrid.isPickable = false;
    if (!groundMaterial) {
      groundMaterial = new BABYLON.PBRMaterial("ground-material", scene);
      groundMaterial.albedoColor = BABYLON.Color3.White();
      groundMaterial.metallic = 0;
      groundMaterial.roughness = 1;
      groundMaterial.fogEnabled = true;
    }
    ground.material = groundMaterial;
    ground.isPickable = false;
    ground.freezeWorldMatrix();
    groundGrid.freezeWorldMatrix();
    applyVisualizationSettings();
    return planeY;
  }

  function fitShadowToTree(bounds, scale, planeY) {
    if (!keyLight || !shadowGenerator) return;
    const leafPad = showLeavesInput.checked ? leafSizeInput.valueAsNumber * scale * 2.5 : 0;
    const minX = bounds.min.x * scale - leafPad;
    const minY = Math.min(bounds.min.y * scale - leafPad, planeY);
    const minZ = bounds.min.z * scale - leafPad;
    const maxX = bounds.max.x * scale + leafPad;
    const maxY = bounds.max.y * scale + leafPad;
    const maxZ = bounds.max.z * scale + leafPad;
    const center = new BABYLON.Vector3(
      (minX + maxX) * 0.5,
      (minY + maxY) * 0.5,
      (minZ + maxZ) * 0.5
    );
    const radius = Math.max(Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5, 2);
    const dir = keyLight.direction;
    keyLight.position.copyFromFloats(
      center.x - dir.x * (radius * 2.5 + 4),
      center.y - dir.y * (radius * 2.5 + 4),
      center.z - dir.z * (radius * 2.5 + 4)
    );
    const up = Math.abs(dir.y) > 0.99 ? BABYLON.Axis.Z : BABYLON.Axis.Y;
    const viewMatrix = BABYLON.Matrix.LookAtLH(keyLight.position, center, up);
    const corner = new BABYLON.Vector3();
    const projected = new BABYLON.Vector3();
    let orthoMinX = Infinity;
    let orthoMaxX = -Infinity;
    let orthoMinY = Infinity;
    let orthoMaxY = -Infinity;
    let orthoMinZ = Infinity;
    let orthoMaxZ = -Infinity;
    const expand = point => {
      BABYLON.Vector3.TransformCoordinatesToRef(point, viewMatrix, projected);
      if (projected.x < orthoMinX) orthoMinX = projected.x;
      if (projected.x > orthoMaxX) orthoMaxX = projected.x;
      if (projected.y < orthoMinY) orthoMinY = projected.y;
      if (projected.y > orthoMaxY) orthoMaxY = projected.y;
      if (projected.z < orthoMinZ) orthoMinZ = projected.z;
      if (projected.z > orthoMaxZ) orthoMaxZ = projected.z;
    };
    const xs = [minX, maxX];
    const ys = [minY, maxY];
    const zs = [minZ, maxZ];
    for (const x of xs) {
      for (const y of ys) {
        for (const z of zs) {
          corner.set(x, y, z);
          expand(corner);
          if (dir.y < -1e-4) {
            const t = Math.max(0, (planeY - y) / dir.y);
            corner.set(x + dir.x * t, planeY, z + dir.z * t);
            expand(corner);
          }
        }
      }
    }
    const pad = Math.max(radius * 0.08, 0.5);
    keyLight.autoUpdateExtends = false;
    keyLight.autoCalcShadowZBounds = false;
    keyLight.orthoLeft = orthoMinX - pad;
    keyLight.orthoRight = orthoMaxX + pad;
    keyLight.orthoBottom = orthoMinY - pad;
    keyLight.orthoTop = orthoMaxY + pad;
    keyLight.shadowMinZ = Math.max(0.1, orthoMinZ - pad);
    keyLight.shadowMaxZ = Math.max(keyLight.shadowMinZ + 1, orthoMaxZ + pad);
    const shadowMap = shadowGenerator.getShadowMap();
    if (shadowMap) shadowMap.resetRefreshCounter();
  }

  function buildMergedBranchMeshes(rows, colorStats, scale) {
    const sides = 6;
    const ringVerts = sides + 1;
    const vertsPerSegment = ringVerts * 2;
    const indicesPerSegment = sides * 6;
    const cosTable = new Float32Array(ringVerts);
    const sinTable = new Float32Array(ringVerts);
    for (let s = 0; s <= sides; s += 1) {
      const angle = (s / sides) * Math.PI * 2;
      cosTable[s] = Math.cos(angle);
      sinTable[s] = Math.sin(angle);
    }

    const palette = visualizationSettings.barkTexture !== "plain"
      ? realisticBarkMaterials
      : materialPalette;
    const bucketCounts = new Int32Array(palette.length);
    const segmentMaterials = new Int32Array(rows.length);
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (BABYLON.Vector3.DistanceSquared(row.start, row.end) <= 0) {
        segmentMaterials[i] = -1;
        continue;
      }
      const matIndex = materialIndexForSegment(row, colorStats);
      segmentMaterials[i] = matIndex;
      bucketCounts[matIndex] += 1;
    }

    const buckets = palette.map((_, matIndex) => {
      const count = bucketCounts[matIndex];
      if (!count) return null;
      return {
        positions: new Float32Array(count * vertsPerSegment * 3),
        normals: new Float32Array(count * vertsPerSegment * 3),
        uvs: new Float32Array(count * vertsPerSegment * 2),
        indices: new Uint32Array(count * indicesPerSegment),
        segmentIds: new Int32Array(count),
        vertOffset: 0,
        indexOffset: 0,
        segOffset: 0
      };
    });

    const scratchDir = new BABYLON.Vector3();
    const scratchRef = new BABYLON.Vector3();
    const scratchTangentX = new BABYLON.Vector3();
    const scratchTangentZ = new BABYLON.Vector3();

    for (let i = 0; i < rows.length; i += 1) {
      const matIndex = segmentMaterials[i];
      if (matIndex < 0) continue;
      const row = rows[i];
      const bucket = buckets[matIndex];

      row.end.subtractToRef(row.start, scratchDir);
      const rawLength = scratchDir.length();
      const length = rawLength * scale;
      scratchDir.scaleInPlace(1 / rawLength);

      if (Math.abs(scratchDir.y) < 0.9) {
        scratchRef.set(0, 1, 0);
      } else {
        scratchRef.set(1, 0, 0);
      }
      BABYLON.Vector3.CrossToRef(scratchRef, scratchDir, scratchTangentX);
      scratchTangentX.normalize();
      BABYLON.Vector3.CrossToRef(scratchTangentX, scratchDir, scratchTangentZ);

      const startX = row.start.x * scale;
      const startY = row.start.y * scale;
      const startZ = row.start.z * scale;
      const endX = row.end.x * scale;
      const endY = row.end.y * scale;
      const endZ = row.end.z * scale;
      const r0 = row.diam1 * scale * 0.5;
      const r1 = row.diam2 * scale * 0.5;
      const slopeY = length > 0 ? (r0 - r1) / length : 0;
      const invNorm = 1 / Math.hypot(1, slopeY);
      const slopeNormX = scratchDir.x * slopeY * invNorm;
      const slopeNormY = scratchDir.y * slopeY * invNorm;
      const slopeNormZ = scratchDir.z * slopeY * invNorm;

      const baseVertex = bucket.vertOffset;
      let pOff = baseVertex * 3;
      let uOff = baseVertex * 2;
      const { positions, normals, uvs, indices } = bucket;

      for (let s = 0; s <= sides; s += 1) {
        const c = cosTable[s];
        const sn = sinTable[s];
        const rx = scratchTangentX.x * c + scratchTangentZ.x * sn;
        const ry = scratchTangentX.y * c + scratchTangentZ.y * sn;
        const rz = scratchTangentX.z * c + scratchTangentZ.z * sn;
        const nx = rx * invNorm + slopeNormX;
        const ny = ry * invNorm + slopeNormY;
        const nz = rz * invNorm + slopeNormZ;
        const u = s / sides;

        // Bottom vertex
        positions[pOff] = startX + rx * r0;
        positions[pOff + 1] = startY + ry * r0;
        positions[pOff + 2] = startZ + rz * r0;
        normals[pOff] = nx;
        normals[pOff + 1] = ny;
        normals[pOff + 2] = nz;
        uvs[uOff] = u;
        uvs[uOff + 1] = 0;

        // Top vertex
        positions[pOff + 3] = endX + rx * r1;
        positions[pOff + 4] = endY + ry * r1;
        positions[pOff + 5] = endZ + rz * r1;
        normals[pOff + 3] = nx;
        normals[pOff + 4] = ny;
        normals[pOff + 5] = nz;
        uvs[uOff + 2] = u;
        uvs[uOff + 3] = 1;

        pOff += 6;
        uOff += 4;
      }

      let iOff = bucket.indexOffset;
      for (let s = 0; s < sides; s += 1) {
        const b0 = baseVertex + s * 2;
        const t0 = b0 + 1;
        const b1 = b0 + 2;
        const t1 = b0 + 3;
        indices[iOff] = b0;
        indices[iOff + 1] = t0;
        indices[iOff + 2] = b1;
        indices[iOff + 3] = t0;
        indices[iOff + 4] = t1;
        indices[iOff + 5] = b1;
        iOff += 6;
      }
      bucket.segmentIds[bucket.segOffset++] = row.id;
      bucket.vertOffset += vertsPerSegment;
      bucket.indexOffset = iOff;
    }

    for (let matIndex = 0; matIndex < buckets.length; matIndex += 1) {
      const bucket = buckets[matIndex];
      if (!bucket) continue;
      const mesh = new BABYLON.Mesh(`branches-${matIndex}`, scene);
      const vertexData = new BABYLON.VertexData();
      vertexData.positions = bucket.positions;
      vertexData.normals = bucket.normals;
      vertexData.uvs = bucket.uvs;
      vertexData.indices = bucket.indices;
      vertexData.applyToMesh(mesh, false);
      mesh.material = palette[matIndex];
      mesh.overrideMaterialSideOrientation = BABYLON.Material.ClockWiseSideOrientation;
      mesh.receiveShadows = true;
      mesh.isPickable = true;
      mesh.metadata = {
        isBranchMesh: true,
        segmentIds: bucket.segmentIds,
        facesPerSegment: sides * 2
      };
      mesh.freezeWorldMatrix();
      if (shadowGenerator) shadowGenerator.addShadowCaster(mesh, false);
      branchMeshes.push(mesh);
    }
  }

  function buildBranchMaterials() {
    const useRealisticBark = visualizationSettings.barkTexture !== "plain";
    const makeMaterial = useRealisticBark ? createRealisticBarkMaterial : createBranchMaterial;
    if (useRealisticBark && showLeavesInput.checked) {
      createRealisticBarkMaterial();
      return;
    }
    const darkBrown = BABYLON.Color3.FromHexString("#4a2413");
    const lightBrown = BABYLON.Color3.FromHexString("#e2c49b");
    for (let i = 0; i < 5; i += 1) {
      makeMaterial(BABYLON.Color3.Lerp(darkBrown, lightBrown, i / 4));
    }
    if (!showLeavesInput.checked) {
      const darkGreen = BABYLON.Color3.FromHexString("#24472f");
      const lightGreen = BABYLON.Color3.FromHexString("#8ca878");
      for (let i = 0; i < 5; i += 1) {
        makeMaterial(BABYLON.Color3.Lerp(darkGreen, lightGreen, i / 4));
      }
    }
  }

  function drawTree(rows, preserveCamera = false) {
    if (!window.BABYLON) throw new Error("Babylon.js did not load. Check your internet connection and reload the page.");
    if (showLeavesInput.checked && !leafSizeInput.reportValidity()) return;
    const cameraState = preserveCamera && camera
      ? {
        alpha: camera.alpha,
        beta: camera.beta,
        radius: camera.radius,
        target: camera.getTarget().clone()
      }
      : null;
    activeRows = rows.map(row => ({ ...row }));
    clearTree();
    const colorStats = calculateTree(activeRows);
    const { bounds } = colorStats;
    treeBounds = bounds;
    const size = Math.max(
      bounds.max.x - bounds.min.x,
      bounds.max.y - bounds.min.y,
      bounds.max.z - bounds.min.z,
      1
    );
    treeScale = size > 150 ? 0.01 : 1;
    const scale = treeScale;
    buildBranchMaterials();
    buildMergedBranchMeshes(activeRows, colorStats, scale);
    createLeaves(activeRows, scale, fbaParameters.Randseed);
    const planeY = addGround(bounds);
    fitShadowToTree(bounds, scale, planeY);
    if (selectedBranchId !== null && branchesById.has(selectedBranchId)) {
      const selectedSegment = branchesById.get(selectedBranchId);
      buildSelectionHighlight(selectedSegment);
      updateBranchInspector(selectedSegment);
    } else {
      selectedBranchId = null;
      updateBranchInspector(null);
    }
    updateSelectionTableHighlight();
    if (cameraState) {
      camera.setTarget(cameraState.target);
      camera.alpha = cameraState.alpha;
      camera.beta = cameraState.beta;
      camera.radius = cameraState.radius;
    } else {
      fitCamera(bounds, scale);
    }

    const terminalCountValue = rows.reduce((total, row) =>
      total + Math.max(0, Math.round(row.finStructure)), 0
    );
    segmentCount.textContent = rows.length.toLocaleString();
    terminalCount.textContent = Math.round(terminalCountValue).toLocaleString();
    treeHeight.textContent = `${((bounds.max.y - bounds.min.y) / 100).toFixed(2)} m`;
    loadingState.hidden = true;
    errorState.hidden = true;
  }

  function updateTreeMetrics(dbh, parameters) {
    lastMetricsDbh = dbh;
    hasTreeMetrics = true;
    applyVisualizationSettings();
    treeMetricsError.hidden = true;
    treeMetricsDbh.textContent = `${dbh} cm`;
    try {
      const metrics = fbaSingleTreeSimulation(dbh, parameters);
      lastSimulatedMetrics = metrics;
      applySimulatedMetricsToDOM(metrics);
    } catch (error) {
      lastSimulatedMetrics = null;
      treeMetricsError.textContent = error.message || "The FBA tree metrics could not be calculated.";
      treeMetricsError.hidden = false;
    }
  }

  function fitCamera(bounds, scale) {
    const min = bounds.min.scale(scale);
    const max = bounds.max.scale(scale);
    const center = min.add(max).scale(0.5);
    const extent = BABYLON.Vector3.Distance(min, max);
    camera.setTarget(center);
    camera.radius = Math.max(extent * 1.4, 4);
    camera.lowerRadiusLimit = Math.max(extent * 0.16, 0.5);
    camera.upperRadiusLimit = Math.max(extent * 8, 18);
    camera.alpha = defaultCameraAlpha;
    camera.beta = Math.PI * 0.37;
  }

  function initializeScene() {
    if (!window.BABYLON) {
      setError("Babylon.js could not be loaded. Check your internet connection, then reload.");
      return;
    }
    engine = new BABYLON.Engine(canvas, true, { stencil: true, antialias: true });
    scene = new BABYLON.Scene(engine);
    scene.shadowsEnabled = true;
    scene.skipPointerMovePicking = true;
    camera = new BABYLON.ArcRotateCamera("camera", defaultCameraAlpha, Math.PI * 0.37, 30, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(canvas, true);
    camera.wheelPrecision = 35;
    camera.panningSensibility = 250;
    camera.minZ = 0.01;
    scene.activeCamera = camera;

    const hemispheric = new BABYLON.HemisphericLight("ambient-light", new BABYLON.Vector3(0, 1, 0), scene);
    hemispheric.intensity = 0.5;
    hemispheric.diffuse = BABYLON.Color3.FromHexString("#e7e7e1");
    hemispheric.groundColor = BABYLON.Color3.FromHexString("#77766f");
    keyLight = new BABYLON.DirectionalLight(
      "key-light",
      new BABYLON.Vector3(-1, -2, -1).normalize(),
      scene
    );
    keyLight.position = new BABYLON.Vector3(100, 200, 100);
    keyLight.intensity = 2.2;
    shadowGenerator = new BABYLON.ShadowGenerator(2048, keyLight);
    shadowGenerator.usePercentageCloserFiltering = true;
    shadowGenerator.filteringQuality = BABYLON.ShadowGenerator.QUALITY_MEDIUM;
    shadowGenerator.bias = 0.0005;
    shadowGenerator.normalBias = 0.02;
    const shadowMap = shadowGenerator.getShadowMap();
    if (shadowMap) shadowMap.refreshRate = BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;

    const isBranchMeshPredicate = mesh => Boolean(mesh.metadata && mesh.metadata.isBranchMesh);
    const pickBranchIdAtPointer = () => {
      const pick = scene.pick(scene.pointerX, scene.pointerY, isBranchMeshPredicate);
      if (pick && pick.hit && pick.pickedMesh && pick.pickedMesh.metadata && pick.faceId >= 0) {
        const { segmentIds, facesPerSegment } = pick.pickedMesh.metadata;
        return segmentIds[Math.floor(pick.faceId / facesPerSegment)] ?? null;
      }
      return null;
    };

    let hoverPickRaf = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let pointerDownButton = -1;
    canvas.addEventListener("pointerleave", () => {
      if (hoverPickRaf) {
        window.cancelAnimationFrame(hoverPickRaf);
        hoverPickRaf = 0;
      }
      setHoveredBranch(null);
    });
    scene.onPointerObservable.add(pointerInfo => {
      const event = pointerInfo.event;
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERMOVE) {
        if (event.buttons !== 0 || parameterDialog.open || displaySettingsDialog.open || pruneWeightDialog.open) {
          if (hoverPickRaf) {
            window.cancelAnimationFrame(hoverPickRaf);
            hoverPickRaf = 0;
          }
          setHoveredBranch(null);
          return;
        }
        if (hoverPickRaf) return;
        hoverPickRaf = window.requestAnimationFrame(() => {
          hoverPickRaf = 0;
          if (!scene || scene.isDisposed || !branchMeshes.length) return;
          setHoveredBranch(pickBranchIdAtPointer());
        });
        return;
      }
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERDOWN) {
        pointerDownX = event.clientX;
        pointerDownY = event.clientY;
        pointerDownButton = event.button;
        return;
      }
      if (pointerInfo.type !== BABYLON.PointerEventTypes.POINTERUP || pointerDownButton !== 0) {
        return;
      }
      pointerDownButton = -1;
      if (Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY) >= 5) return;
      const branchId = pickBranchIdAtPointer();
      if (branchId !== null) {
        selectBranchSegment(branchId);
        return;
      }
      if (selectedBranchId !== null) selectBranchSegment(null);
    });

    engine.runRenderLoop(() => {
      if (autoRotationEnabled) camera.alpha += Math.min(engine.getDeltaTime(), 50) * 0.0001;
      scene.render();
    });
    window.addEventListener("resize", () => engine.resize());
  }

  function runTreeGeneration(dbh, parameters) {
    const generated = generateTreeRows(dbh, parameters);
    const rows = loadBranchTable(generated);
    const seedLabel = parameters.Randseed === null ? "random seed" : `seed ${parameters.Randseed}`;
    setTableSource(`Generated ${selectedSpecies} FBA tree · DBH ${dbh} cm · ${seedLabel}`);
    drawTree(rows);
    updateTreeMetrics(dbh, parameters);
  }

  async function generateInitialTree() {
    try {
      const dbh = dbhInput.valueAsNumber;
      if (visualizationSettings.leafTexture !== "natural") {
        await waitForLeafTextureImage(visualizationSettings.leafTexture);
      }
      runTreeGeneration(dbh, fbaParameters);
    } catch (error) {
      loadingState.hidden = true;
      errorState.hidden = false;
      errorState.textContent = error.message || "The initial FBA tree could not be generated.";
    }
  }

  initializeScene();
  syncSeedControls();
  syncOrientationInputs();
  updateParameterStatus();
  renderParameterDialog();
  generateInitialTree();

  function applySpeciesSelection(speciesName) {
    if (speciesName === customSpeciesOptionValue) return;
    selectedLibrary = speciesName;
    customSpeciesName = null;
    selectedSpecies = speciesName;
    defaultFbaParameters = loadSpeciesLibrary(selectedLibrary);
    fbaParameters = { ...defaultFbaParameters, Randseed: null };
    syncSeedControls();
    syncOrientationInputs();
    updateParameterStatus();
    generatorError.hidden = true;
    updateCurrentBranchOrientation();
  }

  speciesSelect.addEventListener("change", () => applySpeciesSelection(speciesSelect.value));
  alloSpeciesSelect.addEventListener("change", () => applySpeciesSelection(alloSpeciesSelect.value));
  for (const name of orientationParameterNames) {
    const input = orientationInputs.get(name);
    input.addEventListener("input", event => {
      const value = event.currentTarget.value.trim();
      const number = Number(value);
      if (
        value &&
        Number.isFinite(number) &&
        number >= minOrientationAngle &&
        number <= maxOrientationAngle
      ) {
        fbaParameters[name] = number;
        updateParameterStatus();
      }
    });
    input.addEventListener("change", () => {
      if (readOrientationInputs(orientationError)) updateCurrentBranchOrientation();
    });
  }
  useRandomSeedInput.addEventListener("change", () => {
    randomSeedInput.disabled = !useRandomSeedInput.checked;
    if (useRandomSeedInput.checked && !randomSeedInput.value) {
      randomSeedInput.value = String(defaultFbaParameters.Randseed ?? 42);
    }
    syncSeedParameter();
  });
  randomSeedInput.addEventListener("input", syncSeedParameter);
  let speciesNameEdited = false;
  function openParameterDialog() {
    parameterError.hidden = true;
    speciesNameInputSet(selectedSpecies, customSpeciesName !== null);
    renderParameterDialog();
    parameterDialog.showModal();
  }
  function speciesNameInputSet(name, isCustom) {
    parameterSpeciesNameInput.value = name;
    speciesNameEdited = isCustom;
  }
  parameterSpeciesNameInput.addEventListener("input", () => {
    speciesNameEdited = true;
  });
  const syncDialogSpeciesName = event => {
    if (speciesNameEdited || !event.target.matches("input[name]")) return;
    const isModifiedFromDefault = parameterFields.some(({ name }) => {
      const input = parameterGroups.querySelector(`[name="${name}"]`);
      if (!input) return false;
      if (input.type === "checkbox") {
        return (input.checked ? 1 : 0) !== Number(defaultFbaParameters[name]);
      }
      const raw = input.value.trim();
      if (name === "BranchQ" && !raw) return defaultFbaParameters[name] !== null;
      return Number(raw) !== defaultFbaParameters[name];
    });
    parameterSpeciesNameInput.value = isModifiedFromDefault
      ? `${selectedLibrary} (modified)`
      : selectedLibrary;
  };
  parameterGroups.addEventListener("input", syncDialogSpeciesName);
  parameterGroups.addEventListener("change", syncDialogSpeciesName);
  document.getElementById("open-parameters").addEventListener("click", openParameterDialog);
  document.getElementById("allo-open-parameters").addEventListener("click", openParameterDialog);
  document.getElementById("open-display-settings").addEventListener("click", () => {
    document.querySelector(`input[name="background-style"][value="${visualizationSettings.background}"]`).checked = true;
    document.querySelector(`input[name="bark-texture"][value="${visualizationSettings.barkTexture}"]`).checked = true;
    document.querySelector(`input[name="leaf-texture"][value="${visualizationSettings.leafTexture}"]`).checked = true;
    document.querySelector(`input[name="ground-grid"][value="${visualizationSettings.groundGrid}"]`).checked = true;
    displaySettingsDialog.showModal();
  });
  function hideTreeMetrics() {
    visualizationSettings.showStructureSummary = false;
    applyVisualizationSettings();
  }
  treeMetricsPin.addEventListener("click", () => {
    treeSummaryPinned = !treeSummaryPinned;
    applyVisualizationSettings();
  });
  treeMetrics.addEventListener("mouseleave", () => {
    if (!treeSummaryPinned) hideTreeMetrics();
  });
  function showTreeMetrics() {
    visualizationSettings.showStructureSummary = true;
    applyVisualizationSettings();
  }
  treeMetricsShow.addEventListener("mouseenter", showTreeMetrics);
  treeMetricsShow.addEventListener("focus", showTreeMetrics);
  treeMetricsShow.addEventListener("click", showTreeMetrics);
  document.getElementById("close-display-settings").addEventListener("click", () => displaySettingsDialog.close());
  document.getElementById("cancel-display-settings").addEventListener("click", () => displaySettingsDialog.close());
  document.getElementById("apply-display-settings").addEventListener("click", async () => {
    const previousBarkTexture = visualizationSettings.barkTexture;
    const previousLeafTexture = visualizationSettings.leafTexture;
    visualizationSettings.background = document.querySelector('input[name="background-style"]:checked').value;
    visualizationSettings.barkTexture = document.querySelector('input[name="bark-texture"]:checked').value;
    visualizationSettings.leafTexture = document.querySelector('input[name="leaf-texture"]:checked').value;
    visualizationSettings.groundGrid = document.querySelector('input[name="ground-grid"]:checked').value === "true";
    applyVisualizationSettings();
    displaySettingsDialog.close();
    if (
      (previousBarkTexture !== visualizationSettings.barkTexture ||
        previousLeafTexture !== visualizationSettings.leafTexture) &&
      activeRows.length
    ) {
      try {
        if (visualizationSettings.leafTexture !== "natural") {
          await waitForLeafTextureImage(visualizationSettings.leafTexture);
        }
        drawTree(activeRows, true);
      } catch (error) {
        errorState.hidden = false;
        errorState.textContent = error.message || "The selected leaf texture could not be loaded.";
      }
    }
  });
  displaySettingsDialog.addEventListener("click", event => {
    if (event.target === displaySettingsDialog) displaySettingsDialog.close();
  });

  function readPruneWeightForm() {
    const percent = Number(pruneWeightPercentInput.value);
    const region = document.querySelector('input[name="prune-region"]:checked').value;
    const side = document.querySelector('input[name="prune-side"]:checked').value;
    return { percent, region, side };
  }

  function updatePruneWeightPreview() {
    const { percent, region, side } = readPruneWeightForm();
    pruneSideOptions.hidden = region !== "side";
    pruneWeightError.hidden = true;

    if (!activeRows.length || activeRows.length <= 1) {
      pruneWeightError.textContent = "No lateral branches are available to prune.";
      pruneWeightError.hidden = false;
      prunePreviewBranches.textContent = "0";
      prunePreviewSegments.textContent = "0";
      prunePreviewMass.textContent = "0 kg";
      prunePreviewPercent.textContent = "0%";
      applyPruneWeightButton.disabled = true;
      return null;
    }
    if (!Number.isFinite(percent) || percent < 1 || percent > 95) {
      pruneWeightError.textContent = "Enter a target percentage between 1 and 95%.";
      pruneWeightError.hidden = false;
      prunePreviewBranches.textContent = "—";
      prunePreviewSegments.textContent = "—";
      prunePreviewMass.textContent = "—";
      prunePreviewPercent.textContent = "—";
      applyPruneWeightButton.disabled = true;
      return null;
    }
    const plan = computeWeightPrunePlan(percent, region, side);
    prunePreviewBranches.textContent = plan.branchCount.toLocaleString();
    prunePreviewSegments.textContent = plan.segmentCount.toLocaleString();
    prunePreviewMass.textContent = `${metricFormatter.format(plan.weightG / 1000)} kg`;
    prunePreviewPercent.textContent = `${percentFormatter.format(plan.actualPercent)}%`;
    applyPruneWeightButton.disabled = plan.segmentCount === 0;
    return plan;
  }

  openPruneWeightButton.addEventListener("click", () => {
    setHoveredBranch(null);
    updatePruneWeightPreview();
    pruneWeightDialog.showModal();
  });
  document.getElementById("close-prune-weight").addEventListener("click", () => pruneWeightDialog.close());
  document.getElementById("cancel-prune-weight").addEventListener("click", () => pruneWeightDialog.close());
  pruneWeightDialog.addEventListener("click", event => {
    if (event.target === pruneWeightDialog) pruneWeightDialog.close();
  });
  pruneWeightRange.addEventListener("input", () => {
    pruneWeightPercentInput.value = pruneWeightRange.value;
    updatePruneWeightPreview();
  });
  pruneWeightPercentInput.addEventListener("input", () => {
    const val = Number(pruneWeightPercentInput.value);
    if (Number.isFinite(val)) {
      pruneWeightRange.value = String(Math.max(1, Math.min(90, val)));
    }
    updatePruneWeightPreview();
  });
  for (const input of document.querySelectorAll('input[name="prune-region"], input[name="prune-side"]')) {
    input.addEventListener("change", updatePruneWeightPreview);
  }
  applyPruneWeightButton.addEventListener("click", () => {
    const plan = updatePruneWeightPreview();
    if (!plan || !plan.segmentCount) return;
    pruneWeightDialog.close();
    applyBranchRemoval(plan.removeIds);
  });
  const uploadParametersInput = document.getElementById("upload-parameters");
  const downloadParametersButton = document.getElementById("download-parameters");
  let pendingUploadedOrientation = null;

  function clearPendingOrientation() {
    pendingUploadedOrientation = null;
  }

  function readParameterDialogInputs() {
    const howPInput = parameterGroups.querySelector('[name="HowP"]');
    const isCauchyP = Number(howPInput ? howPInput.value : 0) === 1;
    const cauchyPNames = new Set(["LocalityP", "ScaleP"]);
    const nonParamPNames = new Set(["Prob1P", "Prob2P", "Prob3P", "Prob4P", "Prob5P", "Prob6P"]);
    const nextParameters = {};
    for (const { name } of parameterFields) {
      const input = parameterGroups.querySelector(`[name="${name}"]`);
      if (input.type === "checkbox") {
        nextParameters[name] = input.checked ? 1 : 0;
        continue;
      }
      const value = input.value.trim();
      const isInactivePField = (isCauchyP && nonParamPNames.has(name)) || (!isCauchyP && cauchyPNames.has(name));
      if (!value && isInactivePField) {
        nextParameters[name] = defaultFbaParameters[name];
        continue;
      }
      if (!value && name === "BranchQ") {
        nextParameters[name] = null;
        continue;
      }
      if (!value) {
        parameterError.textContent = `${name} is required.`;
        parameterError.hidden = false;
        input.focus();
        return null;
      }
      const number = Number(value);
      if (!Number.isFinite(number)) {
        parameterError.textContent = `${name} must be a finite number.`;
        parameterError.hidden = false;
        input.focus();
        return null;
      }
      nextParameters[name] = number;
    }
    if (isCauchyP && nextParameters.ScaleP <= 0) {
      parameterError.textContent = "ScaleP must be greater than zero when Cauchy distribution is selected.";
      parameterError.hidden = false;
      parameterGroups.querySelector('[name="ScaleP"]').focus();
      return null;
    }
    for (const name of ["DWperVTwig", "DWperVBranch", "DWperVWood", "SLA", "MaxLAICanopy"]) {
      if (nextParameters[name] <= 0) {
        parameterError.textContent = `${name} must be greater than zero.`;
        parameterError.hidden = false;
        return null;
      }
    }
    if (nextParameters.Areaperleaf < 0) {
      parameterError.textContent = "Areaperleaf must be zero or greater.";
      parameterError.hidden = false;
      return null;
    }
    if (nextParameters.MaxDiamTwig <= 0 || nextParameters.MaxDiamBranch < nextParameters.MaxDiamTwig) {
      parameterError.textContent = "MaxDiamBranch must be greater than or equal to a positive MaxDiamTwig.";
      parameterError.hidden = false;
      return null;
    }
    parameterError.hidden = true;
    return nextParameters;
  }

  document.getElementById("close-parameters").addEventListener("click", () => {
    clearPendingOrientation();
    parameterDialog.close();
  });
  document.getElementById("cancel-parameters").addEventListener("click", () => {
    clearPendingOrientation();
    parameterDialog.close();
  });
  document.getElementById("reset-parameters").addEventListener("click", () => {
    clearPendingOrientation();
    speciesNameInputSet(selectedLibrary, false);
    renderParameterDialog(defaultFbaParameters);
    for (const name of orientationParameterNames) {
      fbaParameters[name] = defaultFbaParameters[name];
    }
    syncOrientationInputs();
    updateParameterStatus();
    parameterError.hidden = true;
    updateCurrentBranchOrientation();
  });
  function formatYamlScalar(value) {
    if (value === null || value === undefined) return "null";
    if (typeof value === "number") return String(value);
    const text = String(value);
    return /^[a-zA-Z0-9._-]+$/.test(text) ? text : JSON.stringify(text);
  }

  function serializeParametersYaml(speciesName, parameters) {
    const lines = [
      `species: ${formatYamlScalar(speciesName)}`,
      "parameters:"
    ];
    for (const [key, value] of Object.entries(parameters)) {
      lines.push(`  ${key}: ${formatYamlScalar(value)}`);
    }
    return `${lines.join("\n")}\n`;
  }

  function stripYamlComment(line) {
    let inQuote = null;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuote) {
        if (ch === "\\" && inQuote === '"') {
          i += 1;
        } else if (ch === inQuote) {
          inQuote = null;
        }
      } else if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]))) {
        return line.slice(0, i);
      }
    }
    return line;
  }

  function parseYamlScalar(raw) {
    const value = raw.trim();
    if (!value || value === "null" || value === "~") return null;
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      return value.slice(1, -1);
    }
    if (value === "true") return true;
    if (value === "false") return false;
    const number = Number(value);
    if (Number.isFinite(number)) return number;
    return value;
  }

  function parseParametersYaml(text) {
    const root = {};
    let target = root;
    let inParametersBlock = false;
    let blockIndent = 0;

    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
    for (let lineNumber = 0; lineNumber < lines.length; lineNumber += 1) {
      const cleaned = stripYamlComment(lines[lineNumber]).replace(/\s+$/, "");
      if (!cleaned.trim()) continue;
      const indent = cleaned.match(/^ */)[0].length;
      const content = cleaned.slice(indent);
      const separatorIndex = content.indexOf(":");
      if (separatorIndex === -1) {
        throw new Error(`Invalid YAML syntax on line ${lineNumber + 1}.`);
      }
      const key = content.slice(0, separatorIndex).trim();
      const rawValue = content.slice(separatorIndex + 1).trim();
      if (!key) {
        throw new Error(`Missing YAML key on line ${lineNumber + 1}.`);
      }

      if (inParametersBlock && indent <= blockIndent) {
        inParametersBlock = false;
        target = root;
      }

      if (key === "parameters" && rawValue === "") {
        root.parameters = {};
        target = root.parameters;
        inParametersBlock = true;
        blockIndent = indent;
        continue;
      }

      target[key] = parseYamlScalar(rawValue);
    }
    return root;
  }

  function isModifiedFromLibrary(nextParameters, nextOrientation) {
    return (fbaParameters.Randseed !== null &&
      fbaParameters.Randseed !== defaultFbaParameters.Randseed) ||
      parameterFields.some(({ name }) => nextParameters[name] !== defaultFbaParameters[name]) ||
      orientationParameterNames.some(name => nextOrientation[name] !== defaultFbaParameters[name]);
  }

  function validateSpeciesNameForSave(enteredName, nextParameters, nextOrientation) {
    if (!enteredName) return true;
    const isAutoModified = enteredName === `${selectedLibrary} (modified)`;
    if (isAutoModified) return true;
    const matchesSelectedLibrary = normalizeSpeciesName(enteredName) === normalizeSpeciesName(selectedLibrary);
    const modified = isModifiedFromLibrary(nextParameters, nextOrientation);
    if (matchesSelectedLibrary && !modified) return true;
    if (customSpeciesName !== null && normalizeSpeciesName(enteredName) === normalizeSpeciesName(customSpeciesName)) {
      return true;
    }
    if (isSpeciesNameTaken(enteredName)) {
      parameterError.textContent = `Species name "${enteredName}" already exists. Please enter a unique species name.`;
      parameterError.hidden = false;
      parameterSpeciesNameInput.focus();
      parameterSpeciesNameInput.select();
      return false;
    }
    return true;
  }

  downloadParametersButton.addEventListener("click", () => {
    const nextParameters = readParameterDialogInputs();
    if (!nextParameters) return;
    const orientationValues = pendingUploadedOrientation || Object.fromEntries(
      orientationParameterNames.map(name => [name, fbaParameters[name]])
    );
    const enteredName = parameterSpeciesNameInput.value.trim();
    if (!validateSpeciesNameForSave(enteredName, nextParameters, orientationValues)) return;
    const exportName = enteredName || selectedSpecies;
    const yaml = serializeParametersYaml(exportName, {
      ...nextParameters,
      ...orientationValues
    });
    const blob = new Blob([yaml], { type: "text/yaml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyName(exportName)}-fba-parameters.yml`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  uploadParametersInput.addEventListener("change", async event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    parameterError.hidden = true;
    try {
      const text = await file.text();
      const isJsonFile = file.name.toLowerCase().endsWith(".json") || text.trimStart().startsWith("{");
      const parsed = isJsonFile ? JSON.parse(text) : parseParametersYaml(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("The uploaded file must contain parameter key-value pairs.");
      }
      const source = parsed.parameters && typeof parsed.parameters === "object" && !Array.isArray(parsed.parameters)
        ? parsed.parameters
        : parsed;
      const merged = { ...fbaParameters };
      let loadedCount = 0;

      for (const { name } of parameterFields) {
        if (!Object.hasOwn(source, name)) continue;
        const raw = source[name];
        if (name === "BranchQ" && (raw === null || raw === "")) {
          merged[name] = null;
          loadedCount += 1;
          continue;
        }
        const number = Number(raw);
        if (raw === null || raw === "" || typeof raw === "boolean" || !Number.isFinite(number)) {
          throw new Error(`Invalid numeric value for ${name}.`);
        }
        merged[name] = number;
        loadedCount += 1;
      }

      const nextOrientation = {};
      for (const name of orientationParameterNames) {
        if (!Object.hasOwn(source, name)) continue;
        const raw = source[name];
        const number = Number(raw);
        if (raw === null || raw === "" || typeof raw === "boolean" || !Number.isFinite(number)) {
          throw new Error(`Invalid numeric value for ${name}.`);
        }
        if (number < minOrientationAngle || number > maxOrientationAngle) {
          throw new Error(`${name} must be between ${minOrientationAngle} and ${maxOrientationAngle} degrees.`);
        }
        nextOrientation[name] = number;
        loadedCount += 1;
      }

      if (!loadedCount) {
        throw new Error("No recognized FBA parameters were found in the uploaded file.");
      }

      pendingUploadedOrientation = Object.keys(nextOrientation).length ? nextOrientation : null;
      let conflictMessage = "";
      if (typeof parsed.species === "string" && parsed.species.trim()) {
        const uploadedName = parsed.species.trim();
        let candidate = uploadedName;
        if (isSpeciesNameTaken(candidate)) {
          let suggested = suggestUniqueSpeciesName(candidate);
          let resolved = false;
          while (true) {
            const answer = window.prompt(
              `Species name "${candidate}" already exists. Please enter a unique species name:`,
              suggested
            );
            if (answer === null) break;
            const trimmed = answer.trim();
            if (!trimmed) {
              suggested = suggestUniqueSpeciesName(uploadedName);
              continue;
            }
            if (!isSpeciesNameTaken(trimmed)) {
              candidate = trimmed;
              resolved = true;
              break;
            }
            candidate = trimmed;
            suggested = suggestUniqueSpeciesName(trimmed);
          }
          if (!resolved) {
            conflictMessage = `Species name "${uploadedName}" already exists. Please enter a unique species name before applying.`;
          }
        }
        speciesNameInputSet(candidate, true);
      } else if (!speciesNameEdited) {
        parameterSpeciesNameInput.value = `${selectedLibrary} (modified)`;
      }
      renderParameterDialog(merged);
      const valid = readParameterDialogInputs();
      if (valid && conflictMessage) {
        parameterError.textContent = conflictMessage;
        parameterError.hidden = false;
        parameterSpeciesNameInput.focus();
        parameterSpeciesNameInput.select();
      }
    } catch (error) {
      parameterError.textContent = error.message || "Could not load the uploaded parameter file.";
      parameterError.hidden = false;
    } finally {
      uploadParametersInput.value = "";
    }
  });
  document.getElementById("apply-parameters").addEventListener("click", () => {
    const nextParameters = readParameterDialogInputs();
    if (!nextParameters) return;
    const nextOrientation = {
      ...Object.fromEntries(orientationParameterNames.map(name => [name, fbaParameters[name]])),
      ...(pendingUploadedOrientation || {})
    };
    const enteredName = parameterSpeciesNameInput.value.trim();
    if (!validateSpeciesNameForSave(enteredName, nextParameters, nextOrientation)) return;
    const orientationChanged = orientationParameterNames.some(
      name => nextOrientation[name] !== fbaParameters[name]
    );
    clearPendingOrientation();
    customSpeciesName = (!enteredName || enteredName === selectedLibrary || enteredName === `${selectedLibrary} (modified)`)
      ? null
      : enteredName;
    fbaParameters = {
      ...defaultFbaParameters,
      ...nextParameters,
      ...nextOrientation,
      Randseed: fbaParameters.Randseed
    };
    if (orientationChanged) {
      syncOrientationInputs();
      updateCurrentBranchOrientation();
    }
    updateParameterStatus();
    generatorError.hidden = true;
    parameterDialog.close();
  });
  parameterDialog.addEventListener("click", event => {
    if (event.target === parameterDialog) {
      clearPendingOrientation();
      parameterDialog.close();
    }
  });
  parameterDialog.addEventListener("cancel", clearPendingOrientation);

  fileInput.addEventListener("change", async event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    lastSimulatedMetrics = null;
    lastMetricsDbh = null;
    hasTreeMetrics = false;
    treeMetrics.hidden = true;
    treeMetricsPin.hidden = true;
    treeMetricsShow.hidden = true;
    loadingState.hidden = false;
    errorState.hidden = true;
    try {
      const parsedTable = parseTable(await file.text());
      const rows = loadBranchTable(parsedTable);
      setTableSource(file.name);
      drawTree(rows);
    } catch (error) {
      setError(error.message);
    } finally {
      fileInput.value = "";
    }
  });

  downloadTableButton.addEventListener("click", () => {
    if (!currentTable.headers.length || !currentTable.values.length) return;
    const contents = [
      currentTable.headers.join("\t"),
      ...currentTable.values.map(values => values.join("\t"))
    ].join("\r\n");
    const blob = new Blob([contents], { type: "text/tab-separated-values;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const baseName = currentSourceName
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9_-]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "branches";
    link.href = url;
    link.download = `${baseName}-branches.tsv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  generateButton.addEventListener("click", () => {
    generatorError.hidden = true;
    const dbh = Number(dbhInput.value);
    if (!Number.isFinite(dbh) || dbh < minTreeDiameterCm || dbh > maxTreeDiameterCm) {
      generatorError.textContent = `Tree diameter must be between ${minTreeDiameterCm} and ${maxTreeDiameterCm} cm.`;
      generatorError.hidden = false;
      return;
    }
    if (!readOrientationInputs()) return;
    syncSeedParameter();
    if (useRandomSeedInput.checked && !Number.isInteger(fbaParameters.Randseed)) {
      generatorError.textContent = "Random seed must be a whole number, or turn off Use random seed.";
      generatorError.hidden = false;
      return;
    }

    generateButton.disabled = true;
    generateButton.textContent = "Generating…";
    window.setTimeout(() => {
      try {
        runTreeGeneration(dbh, fbaParameters);
      } catch (error) {
        generatorError.textContent = error.message;
        generatorError.hidden = false;
      } finally {
        generateButton.disabled = false;
        generateButton.textContent = "Generate with FBA";
      }
    }, 0);
  });

  showLeavesInput.addEventListener("change", () => {
    if (activeRows.length) drawTree(activeRows, true);
  });
  leafSizeInput.addEventListener("change", () => {
    if (leafSizeInput.reportValidity() && activeRows.length) drawTree(activeRows, true);
  });

  document.getElementById("reset-view").addEventListener("click", () => {
    if (treeBounds) fitCamera(treeBounds, treeScale);
  });
  autoRotateViewButton.addEventListener("click", () => {
    autoRotationEnabled = !autoRotationEnabled;
    const label = autoRotationEnabled ? "Stop continuous rotation" : "Start continuous rotation";
    autoRotateViewButton.setAttribute("aria-pressed", String(autoRotationEnabled));
    autoRotateViewButton.setAttribute("aria-label", label);
    autoRotateViewButton.title = label;
    autoRotateViewButton.classList.toggle("is-active", autoRotationEnabled);
  });
  function setActiveView(view) {
    const show3d = view === "3d";
    view3dButton.classList.toggle("is-active", show3d);
    view3dButton.setAttribute("aria-selected", String(show3d));
    threeDView.hidden = !show3d;
    viewTableButton.classList.toggle("is-active", !show3d);
    viewTableButton.setAttribute("aria-selected", String(!show3d));
    tableView.hidden = show3d;
    if (show3d && engine) engine.resize();
    if (!show3d) renderTable();
  }
  view3dButton.addEventListener("click", () => setActiveView("3d"));
  viewTableButton.addEventListener("click", () => setActiveView("table"));
  viewSelected3dButton.addEventListener("click", () => setActiveView("3d"));
  branchInspectorClose.addEventListener("click", () => selectBranchSegment(null));
  branchPruneButton.addEventListener("click", pruneSelectedBranch);
  pruneUndoButton.addEventListener("click", undoLastPrune);
  pruneRestoreButton.addEventListener("click", restoreAllBranches);
  summaryPruneUndoButton.addEventListener("click", undoLastPrune);
  summaryPruneRestoreButton.addEventListener("click", restoreAllBranches);
  branchInspectorParent.addEventListener("click", () => {
    const parentId = Number(branchInspectorParent.dataset.parentId);
    if (Number.isFinite(parentId) && branchesById.has(parentId)) {
      selectBranchSegment(parentId);
    }
  });
  branchInspectorShowTable.addEventListener("click", () => {
    if (selectedBranchId === null) return;
    const idColumn = currentTable.headers.indexOf("LinkNumber");
    if (idColumn >= 0) {
      let query = tableSearch.value.trim().toLocaleLowerCase();
      let matchingRows = currentTable.values.filter(values =>
        !query || values.some(value => value.toLocaleLowerCase().includes(query))
      );
      let rowIndex = matchingRows.findIndex(values => Number(values[idColumn]) === selectedBranchId);
      if (rowIndex < 0 && query) {
        tableSearch.value = "";
        query = "";
        matchingRows = currentTable.values;
        rowIndex = matchingRows.findIndex(values => Number(values[idColumn]) === selectedBranchId);
      }
      if (rowIndex >= 0) {
        currentPage = Math.floor(rowIndex / pageSize) + 1;
      }
    }
    setActiveView("table");
    const activeRow = tableBody.querySelector(`tr[data-link-id="${selectedBranchId}"]`);
    if (activeRow) activeRow.scrollIntoView({ block: "center" });
  });
  window.addEventListener("keydown", event => {
    if (
      event.key === "Escape" &&
      selectedBranchId !== null &&
      !parameterDialog.open &&
      !displaySettingsDialog.open &&
      !pruneWeightDialog.open
    ) {
      selectBranchSegment(null);
    }
  });

  function setActivePage(page) {
    const pages = [
      { id: "tree", tab: pageTabTree, panel: pageSingleTree },
      { id: "allometric", tab: pageTabAllometric, panel: pageAllometric },
      { id: "docs", tab: pageTabDocs, panel: pageDocs }
    ];
    for (const item of pages) {
      const isActive = item.id === page;
      item.tab.classList.toggle("is-active", isActive);
      item.tab.setAttribute("aria-selected", String(isActive));
      item.panel.hidden = !isActive;
    }
    if (page === "tree" && engine) engine.resize();
  }
  pageTabTree.addEventListener("click", () => setActivePage("tree"));
  pageTabAllometric.addEventListener("click", () => setActivePage("allometric"));
  pageTabDocs.addEventListener("click", () => setActivePage("docs"));

  function setAllometricView(view) {
    const showChart = view === "chart";
    alloViewChartButton.classList.toggle("is-active", showChart);
    alloViewChartButton.setAttribute("aria-selected", String(showChart));
    alloChartPanel.hidden = !showChart;
    alloViewTableButton.classList.toggle("is-active", !showChart);
    alloViewTableButton.setAttribute("aria-selected", String(!showChart));
    alloTablePanel.hidden = showChart;
  }
  alloViewChartButton.addEventListener("click", () => setAllometricView("chart"));
  alloViewTableButton.addEventListener("click", () => setAllometricView("table"));

  alloUseSeedInput.addEventListener("change", () => {
    alloSeedInput.disabled = !alloUseSeedInput.checked;
    if (alloUseSeedInput.checked && !alloSeedInput.value) {
      alloSeedInput.value = String(defaultFbaParameters.Randseed ?? 42);
    }
  });

  function syncAllometricPruneControls() {
    const enabled = alloPruneEnabledInput.checked;
    alloPruneFields.hidden = !enabled;
    alloPruneMinDbhWrap.hidden = !enabled || alloPruneScopeSelect.value !== "from-dbh";
    alloPruneSideWrap.hidden = !enabled || alloPruneRegionSelect.value !== "side";
  }
  alloPruneEnabledInput.addEventListener("change", syncAllometricPruneControls);
  alloPruneScopeSelect.addEventListener("change", syncAllometricPruneControls);
  alloPruneRegionSelect.addEventListener("change", syncAllometricPruneControls);
  syncAllometricPruneControls();

  function formatCompactTick(value) {
    if (value >= 1e6) return `${metricFormatter.format(value / 1e6)}M`;
    if (value >= 1e3) return `${metricFormatter.format(value / 1e3)}k`;
    if (value >= 1) return metricFormatter.format(value);
    return value.toPrecision(2);
  }

  function buildLogTicks(minVal, maxVal) {
    const minExp = Math.floor(Math.log10(minVal));
    const maxExp = Math.ceil(Math.log10(maxVal));
    const span = maxExp - minExp;
    const multipliers = span <= 2 ? [1, 2, 5] : span <= 4 ? [1, 3] : [1];
    const ticks = [];
    for (let exp = minExp; exp <= maxExp; exp += 1) {
      for (const m of multipliers) {
        const value = m * 10 ** exp;
        if (value >= minVal * 0.999 && value <= maxVal * 1.001) ticks.push(value);
      }
    }
    return ticks.length ? ticks : [minVal, maxVal];
  }

  function renderAllometricPlot(descriptor) {
    const svgNS = "http://www.w3.org/2000/svg";
    const makeEl = (tag, attrs = {}) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
      return el;
    };
    const seriesColors = {
      "Total weight": "#2f6f4e",
      "Total length": "#b5651d",
      "Leaf area": "#4d88c4"
    };
    const allPoints = descriptor.series.flatMap(series => series.data);
    alloPlotTitle.textContent = descriptor.title;
    alloChartLegend.replaceChildren();
    alloChartSvg.replaceChildren();
    alloTooltip.hidden = true;

    if (!allPoints.length) {
      alloEmptyState.hidden = false;
      alloChartSvg.setAttribute("hidden", "");
      alloChartLegend.hidden = true;
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const point of allPoints) {
      if (point.x < minX) minX = point.x;
      if (point.x > maxX) maxX = point.x;
      if (point.y < minY) minY = point.y;
      if (point.y > maxY) maxY = point.y;
    }
    const logMinX = Math.floor(Math.log10(minX) * 10) / 10;
    const logMaxX = Math.ceil(Math.log10(maxX) * 10) / 10;
    const logMinY = Math.floor(Math.log10(minY) * 2) / 2;
    const logMaxY = Math.ceil(Math.log10(maxY) * 2) / 2;
    const spanX = Math.max(logMaxX - logMinX, 1e-6);
    const spanY = Math.max(logMaxY - logMinY, 1e-6);

    const width = 760;
    const height = 320;
    const pad = { top: 18, right: 24, bottom: 44, left: 62 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const mapX = value => pad.left + ((Math.log10(value) - logMinX) / spanX) * plotW;
    const mapY = value => pad.top + plotH - ((Math.log10(value) - logMinY) / spanY) * plotH;

    alloChartSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    for (const tick of buildLogTicks(10 ** logMinX, 10 ** logMaxX)) {
      const x = mapX(tick);
      alloChartSvg.append(makeEl("line", { class: "allo-grid-line", x1: x, y1: pad.top, x2: x, y2: pad.top + plotH }));
      const label = makeEl("text", { class: "allo-tick-label", x, y: pad.top + plotH + 17, "text-anchor": "middle" });
      label.textContent = formatCompactTick(tick);
      alloChartSvg.append(label);
    }
    for (const tick of buildLogTicks(10 ** logMinY, 10 ** logMaxY)) {
      const y = mapY(tick);
      alloChartSvg.append(makeEl("line", { class: "allo-grid-line", x1: pad.left, y1: y, x2: pad.left + plotW, y2: y }));
      const label = makeEl("text", { class: "allo-tick-label", x: pad.left - 8, y: y + 3, "text-anchor": "end" });
      label.textContent = formatCompactTick(tick);
      alloChartSvg.append(label);
    }

    alloChartSvg.append(
      makeEl("line", { class: "allo-axis-line", x1: pad.left, y1: pad.top, x2: pad.left, y2: pad.top + plotH }),
      makeEl("line", { class: "allo-axis-line", x1: pad.left, y1: pad.top + plotH, x2: pad.left + plotW, y2: pad.top + plotH })
    );
    const xTitle = makeEl("text", {
      class: "allo-axis-title",
      x: pad.left + plotW / 2,
      y: height - 8,
      "text-anchor": "middle"
    });
    xTitle.textContent = descriptor.xAxis.label;
    alloChartSvg.append(xTitle);

    const yTitle = makeEl("text", {
      class: "allo-axis-title",
      x: 16,
      y: pad.top + plotH / 2,
      "text-anchor": "middle",
      transform: `rotate(-90 16 ${pad.top + plotH / 2})`
    });
    yTitle.textContent = "Value (log scale)";
    alloChartSvg.append(yTitle);

    const showTip = (event, seriesName, point) => {
      const stageRect = alloChartSvg.getBoundingClientRect();
      alloTooltip.textContent = `${seriesName}: ${metricFormatter.format(point.y)} (DBH ${metricFormatter.format(point.x)} cm)`;
      alloTooltip.hidden = false;
      const left = Math.min(stageRect.width - alloTooltip.offsetWidth - 8, Math.max(8, event.clientX - stageRect.left + 12));
      const top = Math.max(8, event.clientY - stageRect.top - 34);
      alloTooltip.style.left = `${left}px`;
      alloTooltip.style.top = `${top}px`;
    };

    for (const series of descriptor.series) {
      const color = seriesColors[series.name] || "#4a712f";
      const legendItem = document.createElement("span");
      legendItem.className = "allo-legend-item";
      const swatch = document.createElement("span");
      swatch.className = "allo-legend-swatch";
      swatch.style.background = color;
      legendItem.append(swatch, document.createTextNode(series.name));
      alloChartLegend.append(legendItem);

      if (series.data.length > 1) {
        const pathData = series.data
          .map((point, index) => `${index === 0 ? "M" : "L"}${mapX(point.x).toFixed(2)},${mapY(point.y).toFixed(2)}`)
          .join(" ");
        alloChartSvg.append(makeEl("path", {
          d: pathData,
          fill: "none",
          stroke: color,
          "stroke-width": 2.2,
          "stroke-linejoin": "round"
        }));
      }

      for (const point of series.data) {
        const cx = mapX(point.x);
        const cy = mapY(point.y);
        let marker;
        if (series.marker === "square") {
          marker = makeEl("rect", { x: cx - 3.5, y: cy - 3.5, width: 7, height: 7, fill: color, stroke: "#fff", "stroke-width": 1 });
        } else if (series.marker === "triangle") {
          marker = makeEl("polygon", { points: `${cx},${cy - 4.5} ${cx - 4},${cy + 3.5} ${cx + 4},${cy + 3.5}`, fill: color, stroke: "#fff", "stroke-width": 1 });
        } else {
          marker = makeEl("circle", { cx, cy, r: 4, fill: color, stroke: "#fff", "stroke-width": 1 });
        }
        marker.style.cursor = "pointer";
        marker.addEventListener("mouseenter", event => showTip(event, series.name, point));
        marker.addEventListener("mousemove", event => showTip(event, series.name, point));
        marker.addEventListener("mouseleave", () => { alloTooltip.hidden = true; });
        alloChartSvg.append(marker);
      }
    }

    alloEmptyState.hidden = true;
    alloChartSvg.removeAttribute("hidden");
    alloChartLegend.hidden = false;
  }

  function formatSummaryValue(value) {
    return Math.abs(value) < 0.01 && value !== 0
      ? value.toExponential(3)
      : metricFormatter.format(value);
  }

  function renderAllometricSummary(rows) {
    alloSummaryGrid.replaceChildren();
    alloSummaryError.hidden = true;
    try {
      const summary = fbaSummary(rows);
      const byName = new Map(summary.map(item => [item.Variable, item.Value]));
      const used = new Set();
      const pairedRows = [];

      for (const item of summary) {
        if (used.has(item.Variable)) continue;
        const interceptMatch = item.Variable.match(/^Intercept for (.+)$/);
        if (interceptMatch) {
          const name = interceptMatch[1];
          const powerKey = `Power for ${name}`;
          const slopeKey = `Slope for ${name}`;
          const exponentKey = byName.has(powerKey) ? powerKey : (byName.has(slopeKey) ? slopeKey : null);
          const isLinear = exponentKey === slopeKey;
          used.add(item.Variable);
          if (exponentKey) used.add(exponentKey);
          pairedRows.push({
            label: name.charAt(0).toUpperCase() + name.slice(1),
            intercept: item.Value,
            exponent: exponentKey ? byName.get(exponentKey) : null,
            isLinear
          });
        }
      }

      const powerRows = pairedRows.filter(pair => !pair.isLinear);
      const linearRows = pairedRows.filter(pair => pair.isLinear);
      const singles = summary.filter(item => !used.has(item.Variable));
      const fragment = document.createDocumentFragment();

      if (powerRows.length) {
        const table = document.createElement("table");
        table.className = "allo-summary-table";
        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        for (const text of ["Component", "Intercept", "Power", "Equation"]) {
          const th = document.createElement("th");
          th.scope = "col";
          th.textContent = text;
          headRow.append(th);
        }
        thead.append(headRow);
        table.append(thead);

        const tbody = document.createElement("tbody");
        for (const pair of powerRows) {
          const tr = document.createElement("tr");
          const nameTd = document.createElement("th");
          nameTd.scope = "row";
          nameTd.textContent = pair.label;

          const interceptTd = document.createElement("td");
          interceptTd.textContent = formatSummaryValue(pair.intercept);

          const expTd = document.createElement("td");
          expTd.textContent = pair.exponent === null ? "—" : formatSummaryValue(pair.exponent);

          const eqTd = document.createElement("td");
          eqTd.className = "allo-equation-cell";
          if (pair.exponent === null) {
            eqTd.textContent = "—";
          } else {
            eqTd.textContent = `y = ${formatSummaryValue(pair.intercept)} · D`;
            const sup = document.createElement("sup");
            sup.textContent = formatSummaryValue(pair.exponent);
            eqTd.append(sup);
          }

          tr.append(nameTd, interceptTd, expTd, eqTd);
          tbody.append(tr);
        }
        table.append(tbody);
        fragment.append(table);
      }

      if (linearRows.length || singles.length) {
        const extras = document.createElement("div");
        extras.className = "allo-summary-extras";
        for (const pair of linearRows) {
          const card = document.createElement("div");
          card.className = "allo-summary-card";
          const label = document.createElement("span");
          label.textContent = pair.label;
          const value = document.createElement("strong");
          const sign = pair.exponent < 0 ? "−" : "+";
          value.textContent = pair.exponent === null
            ? "—"
            : `y = ${formatSummaryValue(pair.intercept)} ${sign} ${formatSummaryValue(Math.abs(pair.exponent))} · D`;
          card.append(label, value);
          extras.append(card);
        }
        for (const item of singles) {
          const card = document.createElement("div");
          card.className = "allo-summary-card";
          const label = document.createElement("span");
          label.textContent = item.Variable;
          const value = document.createElement("strong");
          value.textContent = formatSummaryValue(item.Value);
          card.append(label, value);
          extras.append(card);
        }
        fragment.append(extras);
      }

      alloSummaryGrid.append(fragment);
    } catch (error) {
      alloSummaryError.textContent = `Could not fit allometric equations: ${error.message}`;
      alloSummaryError.hidden = false;
    }
  }

  const allometricTableHeaders = {
    Dbh_cm: "DBH (cm)",
    Number_of_links: "Number of links",
    Total_length_cm: "Total length (cm)",
    Total_weight_g: "Total weight (g)",
    Leaf_weight_g: "Leaf weight (g)",
    Twig_weight_g: "Twig weight (g)",
    Branch_weight_g: "Branch weight (g)",
    Wood_weight_g: "Wood weight (g)",
    cv_Nlinks: "CV links",
    cv_length: "CV length",
    cv_weight: "CV weight",
    Leafarea_cm2: "Leaf area (cm²)",
    Leaf_weight_ratio: "Leaf weight ratio",
    MinCrownRad: "Min crown radius (log₁₀ cm)",
    Fine_root_length_cm2: "Fine root length (cm)",
    Length_weight: "Length / weight (cm/g)",
    Rel_fine_root_length: "Rel. fine root length"
  };

  function renderAllometricTable(rows) {
    lastAllometricRows = rows;
    alloDownloadTable.disabled = rows.length === 0;
    alloTableCount.textContent = `${rows.length.toLocaleString()} ${rows.length === 1 ? "row" : "rows"}`;
    alloTableEmpty.hidden = rows.length > 0;
    alloTableHead.replaceChildren();
    alloTableBody.replaceChildren();
    if (!rows.length) return;

    const headers = Object.keys(rows[0]);
    const headerRow = document.createElement("tr");
    for (const header of headers) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = allometricTableHeaders[header] || header;
      th.title = header;
      headerRow.append(th);
    }
    alloTableHead.append(headerRow);

    const fragment = document.createDocumentFragment();
    for (const row of rows) {
      const tr = document.createElement("tr");
      for (const header of headers) {
        const td = document.createElement("td");
        const val = row[header];
        td.textContent = typeof val === "number" ? metricFormatter.format(val) : String(val ?? "");
        tr.append(td);
      }
      fragment.append(tr);
    }
    alloTableBody.append(fragment);
  }

  alloDownloadTable.addEventListener("click", () => {
    if (!lastAllometricRows.length) return;
    const headers = Object.keys(lastAllometricRows[0]);
    const contents = [
      headers.join("\t"),
      ...lastAllometricRows.map(row => headers.map(key => row[key]).join("\t"))
    ].join("\r\n");
    const blob = new Blob([contents], { type: "text/tab-separated-values;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${speciesSlug()}-allometric.tsv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  alloRunButton.addEventListener("click", () => {
    alloError.hidden = true;
    const dlow = Number(alloDlowInput.value);
    const dhigh = Number(alloDhighInput.value);
    const ndstep = Number(alloNdstepInput.value);
    const ncal = Number(alloNcalInput.value);
    const roShoSel = Number(alloModeSelect.value);
    const seedRaw = alloSeedInput.value.trim();
    const randseed = alloUseSeedInput.checked && seedRaw ? Number(seedRaw) : null;
    const pruneEnabled = alloPruneEnabledInput.checked;
    const pruneScope = alloPruneScopeSelect.value;
    const prunePercent = Number(alloPrunePercentInput.value);
    const pruneMinDbh = Number(alloPruneMinDbhInput.value);
    const pruneRegion = alloPruneRegionSelect.value;
    const pruneSide = alloPruneSideSelect.value;

    if (!Number.isFinite(dlow) || !Number.isFinite(dhigh) || dlow < minTreeDiameterCm || dhigh > maxTreeDiameterCm || dlow >= dhigh) {
      alloError.textContent = `Enter a valid DBH range between ${minTreeDiameterCm} and ${maxTreeDiameterCm} cm with lowest DBH smaller than highest DBH.`;
      alloError.hidden = false;
      return;
    }
    if (!Number.isInteger(ndstep) || ndstep < 1 || ndstep > 50) {
      alloError.textContent = "DBH steps must be a whole number between 1 and 50.";
      alloError.hidden = false;
      return;
    }
    if (!Number.isInteger(ncal) || ncal < 1 || ncal > 100) {
      alloError.textContent = "Iterations per step must be a whole number between 1 and 100.";
      alloError.hidden = false;
      return;
    }
    if (alloUseSeedInput.checked && !Number.isInteger(randseed)) {
      alloError.textContent = "Random seed must be a whole number, or turn off Use random seed.";
      alloError.hidden = false;
      return;
    }
    if (pruneEnabled && (!Number.isFinite(prunePercent) || prunePercent < 1 || prunePercent > 95)) {
      alloError.textContent = "Weight to prune must be between 1 and 95%.";
      alloError.hidden = false;
      return;
    }
    if (pruneEnabled && pruneScope === "from-dbh" && (!Number.isFinite(pruneMinDbh) || pruneMinDbh < minTreeDiameterCm || pruneMinDbh > maxTreeDiameterCm)) {
      alloError.textContent = `Start pruning DBH must be between ${minTreeDiameterCm} and ${maxTreeDiameterCm} cm.`;
      alloError.hidden = false;
      return;
    }

    const pruneSpecies = getSpecies({
      speciesName: selectedSpecies,
      branches: {
        plagio_max_angle: fbaParameters.plagio_max_angle,
        ortho_bending_angle: fbaParameters.ortho_bending_angle,
        bending_var_angle: fbaParameters.bending_var_angle,
        twig_angle: fbaParameters.twig_angle
      }
    });
    const isRoot = roShoSel === 0;
    const transformBranches = pruneEnabled
      ? (rawBranches, initialDiameter, iterationSeed) => {
        if (pruneScope === "from-dbh" && initialDiameter < pruneMinDbh) {
          return rawBranches;
        }
        const treeBranches = constructTree(rawBranches, pruneSpecies, { seed: iterationSeed }).trees[0].branches;
        const byId = new Map(treeBranches.map(branch => [branch.LinkNumber, branch]));
        const pruneRows = treeBranches.map(branch => {
          const parent = branch.ConnectedTo > 0 ? byId.get(branch.ConnectedTo) : null;
          return {
            id: branch.LinkNumber,
            parentId: branch.ConnectedTo,
            length: branch.Length * 100,
            diam1: branch.Diam1 * 100,
            diam2: branch.Diam2 * 100,
            finStructure: branch.FinStruc,
            level: branch.Level,
            start: parent ? { x: parent.TopX, y: parent.TopY, z: parent.TopZ } : { x: 0, y: 0, z: 0 },
            end: { x: branch.TopX, y: branch.TopY, z: branch.TopZ }
          };
        });
        const plan = computeWeightPrunePlan(prunePercent, pruneRegion, pruneSide, pruneRows, isRoot);
        if (!plan.removeIds.size) return rawBranches;
        return rawBranches.filter(branch => !plan.removeIds.has(branch.LinkNumber));
      }
      : undefined;

    alloRunButton.disabled = true;
    alloRunButton.textContent = "Running…";
    alloProgress.hidden = false;
    alloProgressFill.style.width = "10%";
    alloProgressLabel.textContent = "Simulating architectures…";

    window.setTimeout(() => {
      try {
        const rows = fbaSimulation({
          ...fbaParameters,
          Dlow: dlow,
          Dhigh: dhigh,
          NDstep: ndstep,
          Ncal: ncal,
          RoShoSel: roShoSel,
          NLogstep: alloLogstepInput.checked ? 1 : 0,
          Randseed: randseed,
          transformBranches
        });
        const modeLabel = roShoSel === 1 ? "Shoot" : "Root";
        const seedLabel = randseed === null ? "random seed" : `seed ${randseed}`;
        const sideLabels = { right: "right (+Z)", left: "left (−Z)", front: "front (+X)", back: "back (−X)" };
        const pruneLabel = pruneEnabled
          ? ` · pruned ${percentFormatter.format(prunePercent)}% ${pruneRegion === "side" ? sideLabels[pruneSide] : "bottom"} (${pruneScope === "from-dbh" ? `≥ ${pruneMinDbh} cm` : "all DBH"})`
          : "";
        alloRunSource.textContent = `${selectedSpecies} · ${modeLabel} · ${dlow}–${dhigh} cm · ${seedLabel}${pruneLabel}`;
        alloProgressFill.style.width = "100%";
        alloProgressLabel.textContent = `Completed ${rows.length} DBH steps.`;
        renderAllometricPlot(fbaPlot(rows));
        renderAllometricSummary(rows);
        renderAllometricTable(rows);
      } catch (error) {
        alloError.textContent = error.message || "The allometric simulation failed.";
        alloError.hidden = false;
        alloProgress.hidden = true;
      } finally {
        alloRunButton.disabled = false;
        alloRunButton.textContent = "Run allometric model";
      }
    }, 0);
  });
  tableSearch.addEventListener("input", () => {
    currentPage = 1;
    renderTable();
  });
  previousPage.addEventListener("click", () => {
    currentPage -= 1;
    renderTable();
  });
  nextPage.addEventListener("click", () => {
    currentPage += 1;
    renderTable();
  });
})();
