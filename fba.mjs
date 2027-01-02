const PI = Math.PI;
const LATERAL_DIMENSION = 15;
const VERTICAL_DIMENSION = 15;

export const FBA_DEFAULTS = Object.freeze({
  Intercept: 21.944,
  Slope: 8.462,
  RangeL: 0.2,
  LocalityTC: 0.001,
  ScaleTC: 0.0005,
  Thickening: 0,
  DMin: 0.8,
  RangeDmin: 0.5,
  AvNsub: 2.687150838,
  HowP: 0,
  LocalityP: 1,
  ScaleP: 0.1,
  Prob1P: 0.0279329608938547,
  Prob2P: 0.134078212290503,
  Prob3P: 0.318435754189944,
  Prob4P: 0.240223463687151,
  Prob5P: 0.134078212290503,
  Prob6P: 0.145251396648045,
  Prob1Q: 0.206703910614525,
  Prob2Q: 0.201117318435754,
  Prob3Q: 0.162011173184358,
  Prob4Q: 0.122905027932961,
  Prob5Q: 0.150837988826816,
  BranchQ: null,
  InterceptTwig: 22.657,
  SlopeTwig: 1.4108,
  RangeLTwig: 0.3,
  InterceptBranch: 23,
  SlopeBranch: 0,
  RangeLBranch: 0.5,
  InterceptWood: 120,
  SlopeWood: 0,
  RangeLWood: 0.8,
  InterceptStem: 66,
  SlopeStem: 20,
  RangeLStem: 0.5,
  MaxDiamTwig: 2,
  MaxDiamBranch: 8,
  singleLD: 0,
  LBaretip: 0,
  Dmaxfin: 1.533333333,
  Dzerofin: 2.9,
  Maxfindens: 0.499987708,
  OrthoPlagio: 0,
  DLcontinuous: 1,
  MaxLinks: 300000,
  MaxQueuedBranches: 100000
});

export const TREE_DEFAULTS = Object.freeze({
  plagio_max_angle: 60,
  twig_angle: 60,
  ortho_bending_angle: 5,
  bending_var_angle: 5
});

export const SIMULATION_DEFAULTS = Object.freeze({
  NDstep: 10,
  RoShoSel: 1,
  Dlow: 2,
  Dhigh: 50,
  DWperVTwig: 0.604926301167267,
  DWperVBranch: 0.609585574100232,
  DWperVWood: 0.659889368278869,
  SLA: 85.26298942,
  Areaperleaf: 19.7418100885226,
  MaxLAICanopy: 4,
  FinrootL: 3,
  Specrol: 30000,
  NLogstep: 1,
  Ncal: 10,
  ...FBA_DEFAULTS
});

function makeRandom(seed) {
  if (seed === null || seed === undefined) {
    return {
      uniform: Math.random,
      normal(mean = 0, sd = 1) {
        let u = 0;
        let v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * v);
      }
    };
  }

  let state = Number(seed) >>> 0;
  if (state === 0) state = 0x6d2b79f5;
  let spareNormal;
  return {
    uniform() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    normal(mean = 0, sd = 1) {
      if (spareNormal !== undefined) {
        const value = spareNormal;
        spareNormal = undefined;
        return mean + sd * value;
      }
      let u = 0;
      let v = 0;
      while (u === 0) u = this.uniform();
      while (v === 0) v = this.uniform();
      const radius = Math.sqrt(-2 * Math.log(u));
      spareNormal = radius * Math.sin(2 * PI * v);
      return mean + sd * radius * Math.cos(2 * PI * v);
    }
  };
}

function cauchy(random, location, scale) {
  const u = random.uniform();
  return location + scale * Math.tan(PI * (u - 0.5));
}

function finiteNumber(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${name} must be a finite number.`);
  return number;
}

function chooseWeightedRange(random, ranges) {
  const value = random.uniform();
  let cumulative = 0;
  for (const [probability, sample] of ranges) {
    cumulative += probability;
    if (value < cumulative) return sample();
  }
  return ranges[ranges.length - 1][1]();
}

function sampleP(random, p) {
  if (p.HowP !== 0) {
    for (let attempt = 0; attempt < 10000; attempt += 1) {
      const value = cauchy(random, p.LocalityP, p.ScaleP);
      if (value >= 0.5 && value <= 1.25) return value;
    }
    throw new Error("Could not sample p in [0.5, 1.25]; check LocalityP and ScaleP.");
  }
  return chooseWeightedRange(random, [
    [p.Prob1P, () => 0.5],
    [p.Prob2P, () => 0.5 + random.uniform() * 0.25],
    [p.Prob3P, () => 0.75 + random.uniform() * 0.15],
    [p.Prob4P, () => 0.9 + random.uniform() * 0.2],
    [p.Prob5P, () => 1.1 + random.uniform() * 0.15],
    [p.Prob6P, () => 1.25]
  ]);
}

function sampleQ(random, p) {
  if (p.BranchQ !== null && p.BranchQ !== undefined) {
    return Math.max(0.5, Math.min(0.99, cauchy(random, p.BranchQ, 0.1)));
  }
  const q = chooseWeightedRange(random, [
    [p.Prob1Q, () => 0.5 + random.uniform() * 0.1],
    [p.Prob2Q, () => 0.6 + random.uniform() * 0.1],
    [p.Prob3Q, () => 0.7 + random.uniform() * 0.1],
    [p.Prob4Q, () => 0.8 + random.uniform() * 0.1],
    [p.Prob5Q, () => 0.9 + random.uniform() * 0.1]
  ]);
  return Math.max(0.5, Math.min(0.99, q));
}

function samplePq(random, p, parentDiameterSquared, grandparentDiameterSquared) {
  const limit = Math.max(parentDiameterSquared, grandparentDiameterSquared);
  for (let attempt = 0; attempt < 10000; attempt += 1) {
    const pValue = sampleP(random, p);
    const qValue = sampleQ(random, p);
    if (qValue * parentDiameterSquared / pValue <= limit) {
      return { p: pValue, q: qValue };
    }
  }
  throw new Error("Could not find valid branching p/q values; check the branching parameters.");
}

function validateBranchParameters(initialDiameter, p) {
  if (initialDiameter <= 0) throw new RangeError("initialD must be greater than zero.");
  if (p.DMin <= 0) throw new RangeError("DMin must be greater than zero.");
  if (p.AvNsub < 2) throw new RangeError("AvNsub must be at least 2.");
  if (p.ScaleTC <= 0) throw new RangeError("ScaleTC must be greater than zero.");
  if (p.HowP !== 0 && p.ScaleP <= 0) throw new RangeError("ScaleP must be greater than zero when HowP is enabled.");
  const pTotal = p.Prob1P + p.Prob2P + p.Prob3P + p.Prob4P + p.Prob5P + p.Prob6P;
  const qTotal = p.Prob1Q + p.Prob2Q + p.Prob3Q + p.Prob4Q + p.Prob5Q;
  if (pTotal <= 0 || qTotal <= 0) throw new RangeError("Branching probability totals must be greater than zero.");
  if (!Number.isInteger(p.MaxLinks) || p.MaxLinks < 1) throw new RangeError("MaxLinks must be a positive integer.");
  if (!Number.isInteger(p.MaxQueuedBranches) || p.MaxQueuedBranches < 1) {
    throw new RangeError("MaxQueuedBranches must be a positive integer.");
  }
}

export function fbaBranches(initialD = 10, parameters = {}) {
  if (typeof initialD === "object" && initialD !== null) {
    parameters = initialD;
    initialD = parameters.initialD ?? 10;
  }
  initialD = finiteNumber(initialD, "initialD");
  const p = { ...FBA_DEFAULTS, ...parameters };
  validateBranchParameters(initialD, p);
  const random = makeRandom(p.Randseed);

  const branches = [];
  const initialLength = Math.max(
    0,
    (p.InterceptStem + p.SlopeStem * initialD) * (1 + p.RangeLStem * (random.uniform() - 0.5))
  );
  let taper = cauchy(random, p.LocalityTC, p.ScaleTC);
  if (p.Thickening === 0) taper = Math.abs(taper);

  const proximal = initialD / p.DMin;
  let distal = proximal - taper * initialLength;
  if (distal < 0) distal = proximal;
  branches.push({
    LinkNumber: 1,
    Length: initialLength,
    Diam1: initialD,
    Diam2: distal * p.DMin,
    ConnectedTo: 0,
    FinStruc: 0,
    Largest: 1
  });

  const queue = [{ parentId: 1, diameterSquared: distal * distal }];
  const minBranchDiameterSquared = 1;
  const lowCount = Math.floor(p.AvNsub);
  const probabilityLow = 1 + lowCount - p.AvNsub;
  let queueIndex = 0;

  while (queueIndex < queue.length) {
    if (branches.length >= p.MaxLinks) {
      throw new RangeError(`FBA generation exceeded MaxLinks (${p.MaxLinks}).`);
    }
    const { parentId, diameterSquared } = queue[queueIndex++];
    const parent = branches[parentId - 1];
    const grandparentId = Math.max(1, parent.ConnectedTo);
    const grandparent = branches[grandparentId - 1];
    const { p: pValue, q } = samplePq(
      random,
      p,
      diameterSquared,
      (grandparent.Diam2 / p.DMin) ** 2
    );
    const childCount = random.uniform() < probabilityLow ? lowCount : lowCount + 1;
    const exponent = Math.log(q) / Math.log(1 / childCount);
    const distalSquared = [];
    const firstLink = branches.length + 1;

    for (let childIndex = 1; childIndex <= childCount; childIndex += 1) {
      const fraction = (childIndex / childCount) ** exponent -
        ((childIndex - 1) / childCount) ** exponent;
      const childDiameterSquared = fraction * diameterSquared / pValue;
      const childDiameter = Math.sqrt(Math.max(0, childDiameterSquared));
      let length;
      if (p.singleLD === 1) {
        length = (p.Intercept + p.Slope * (childDiameter * p.DMin)) *
          (1 + p.RangeL * (random.uniform() - 0.5));
      } else if (childDiameter < p.MaxDiamTwig / p.DMin) {
        length = (p.InterceptTwig + p.SlopeTwig * (childDiameter * p.DMin)) *
          (1 + p.RangeLTwig * (random.uniform() - 0.5));
      } else if (childDiameter < p.MaxDiamBranch / p.DMin) {
        length = (p.InterceptBranch + p.SlopeBranch * (childDiameter * p.DMin)) *
          (1 + p.RangeLBranch * (random.uniform() - 0.5));
      } else {
        length = (p.InterceptWood + p.SlopeWood * (childDiameter * p.DMin)) *
          (1 + p.RangeLWood * (random.uniform() - 0.5));
      }
      length = Math.max(length, 0);

      taper = cauchy(random, p.LocalityTC, p.ScaleTC);
      if (p.Thickening === 0) taper = Math.abs(taper);
      let childDistalDiameter = childDiameter - taper * length;
      if (childDistalDiameter < 0) childDistalDiameter = childDiameter;
      const childDistalSquared = childDistalDiameter ** 2;
      distalSquared.push(childDistalSquared);

      let finStructure = 0;
      if (childDiameter < p.Dzerofin) {
        let finalLength = length;
        if (childDiameter < 1) finalLength -= p.LBaretip * (p.Intercept + p.Slope * p.DMin);
        finalLength = Math.max(finalLength, 0);
        finStructure = childDiameter > p.Dmaxfin
          ? p.Maxfindens * finalLength * (p.Dzerofin - childDiameter) / (p.Dzerofin - p.Dmaxfin)
          : p.Maxfindens * finalLength;
      }

      branches.push({
        LinkNumber: branches.length + 1,
        Length: length,
        Diam1: childDiameter * p.DMin,
        Diam2: childDistalDiameter * p.DMin,
        ConnectedTo: parentId,
        FinStruc: finStructure,
        Largest: childIndex === 1 ? 1 : 0
      });
    }

    const minDiameter = (1 + p.RangeDmin * (random.uniform() - 0.5));
    if ((distalSquared[1] ?? 0) >= minDiameter) {
      for (let childIndex = 0; childIndex < childCount; childIndex += 1) {
        if (distalSquared[childIndex] > minBranchDiameterSquared) {
          if (queue.length >= p.MaxQueuedBranches) {
            throw new RangeError(`FBA generation exceeded MaxQueuedBranches (${p.MaxQueuedBranches}).`);
          }
          queue.push({
            parentId: firstLink + childIndex,
            diameterSquared: distalSquared[childIndex]
          });
        }
      }
    }
    if (typeof p.progress_iteration === "function") {
      p.progress_iteration(100 * queueIndex / Math.max(queue.length, 1), `Total paths: ${branches.length}`);
    }
  }

  branches.forEach(branch => {
    branch.Length /= 100;
    branch.Diam1 /= 100;
    branch.Diam2 /= 100;
  });
  if (typeof p.progress_iteration === "function") p.progress_iteration(0, `Total paths: ${branches.length}`);
  return branches;
}

function sampleStandardDeviation(sum, sumSquares, count) {
  if (count < 2) return 0;
  return Math.sqrt(Math.max(0, (sumSquares - sum * sum / count) / (count - 1)));
}

function summarizeShootBranches(branches, parameters) {
  let twigVolume = 0;
  let twigLength = 0;
  let branchVolume = 0;
  let branchLength = 0;
  let woodVolume = 0;
  let woodLength = 0;
  let finStrucTotal = 0;
  for (const branch of branches) {
    const volumeM3 = PI * branch.Length *
      (branch.Diam1 ** 2 + branch.Diam2 ** 2 + branch.Diam1 * branch.Diam2) / 12;
    const volumeCm3 = volumeM3 * 1e6;
    const lengthCm = branch.Length * 100;
    const diameterCm = branch.Diam1 * 100;
    if (diameterCm <= parameters.MaxDiamTwig) {
      twigVolume += volumeCm3;
      twigLength += lengthCm;
    }
    if (diameterCm <= parameters.MaxDiamBranch) {
      branchVolume += volumeCm3;
      branchLength += lengthCm;
    }
    if (diameterCm > parameters.MaxDiamBranch) {
      woodVolume += volumeCm3;
      woodLength += lengthCm;
    }
    finStrucTotal += branch.FinStruc;
  }
  const twigWeight = twigVolume * parameters.DWperVTwig;
  const branchWeight = branchVolume * parameters.DWperVBranch;
  const woodWeight = woodVolume * parameters.DWperVWood;
  const leafArea = finStrucTotal * parameters.Areaperleaf;
  const leafWeight = leafArea / parameters.SLA;
  return {
    length: twigLength + branchLength + woodLength,
    twigWeight,
    branchWeight,
    woodWeight,
    leafArea,
    leafWeight,
    finStrucTotal,
    weight: twigWeight + branchWeight + woodWeight + leafWeight
  };
}

export function fbaSingleTreeSimulation(initialDiameter, parameters = {}) {
  const p = { ...SIMULATION_DEFAULTS, ...parameters };
  const diameter = finiteNumber(initialDiameter, "initialD");
  const iterations = finiteNumber(p.Ncal, "Ncal");
  if (diameter <= 0) throw new RangeError("initialD must be greater than zero.");
  if (!Number.isInteger(iterations) || iterations < 2) {
    throw new RangeError("Ncal must be an integer of at least 2 to calculate coefficients of variation.");
  }
  for (const name of ["DWperVTwig", "DWperVBranch", "DWperVWood", "SLA", "MaxLAICanopy"]) {
    if (finiteNumber(p[name], name) <= 0) throw new RangeError(`${name} must be greater than zero.`);
  }
  if (finiteNumber(p.Areaperleaf, "Areaperleaf") < 0) {
    throw new RangeError("Areaperleaf must be zero or greater.");
  }
  if (p.MaxDiamTwig <= 0 || p.MaxDiamBranch < p.MaxDiamTwig) {
    throw new RangeError("MaxDiamBranch must be greater than or equal to a positive MaxDiamTwig.");
  }

  const totals = {
    links: 0,
    linksSq: 0,
    length: 0,
    lengthSq: 0,
    weight: 0,
    weightSq: 0,
    twigWeight: 0,
    branchWeight: 0,
    woodWeight: 0,
    leafArea: 0,
    leafWeight: 0
  };
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const seed = p.Randseed === null || p.Randseed === undefined
      ? undefined
      : Number(p.Randseed) + iteration;
    const branches = fbaBranches(diameter, { ...p, Randseed: seed });
    const shoot = summarizeShootBranches(branches, p);
    totals.links += branches.length;
    totals.linksSq += branches.length ** 2;
    totals.length += shoot.length;
    totals.lengthSq += shoot.length ** 2;
    totals.weight += shoot.weight;
    totals.weightSq += shoot.weight ** 2;
    totals.twigWeight += shoot.twigWeight;
    totals.branchWeight += shoot.branchWeight;
    totals.woodWeight += shoot.woodWeight;
    totals.leafArea += shoot.leafArea;
    totals.leafWeight += shoot.leafWeight;
  }

  const meanLinks = totals.links / iterations;
  const meanLength = totals.length / iterations;
  const meanWeight = totals.weight / iterations;
  const meanLeafArea = totals.leafArea / iterations;
  const meanLeafWeight = totals.leafWeight / iterations;
  return {
    Dbh_cm: diameter,
    Number_of_links: meanLinks,
    Total_length_cm: meanLength,
    Total_weight_g: meanWeight,
    Leaf_weight_g: Math.max(0.1, meanLeafWeight),
    Twig_weight_g: totals.twigWeight / iterations,
    Branch_weight_g: totals.branchWeight / iterations,
    Wood_weight_g: totals.woodWeight / iterations,
    cv_Nlinks: meanLinks
      ? sampleStandardDeviation(totals.links, totals.linksSq, iterations) / meanLinks
      : 0,
    cv_length: meanLength
      ? sampleStandardDeviation(totals.length, totals.lengthSq, iterations) / meanLength
      : 0,
    cv_weight: meanWeight
      ? sampleStandardDeviation(totals.weight, totals.weightSq, iterations) / meanWeight
      : 0,
    Leafarea_cm2: meanLeafArea,
    Leaf_weight_ratio: meanWeight ? meanLeafWeight / meanWeight : 0,
    MinCrownRad: Math.log10(Math.sqrt(Math.max(0.1, meanLeafArea) / (PI * p.MaxLAICanopy)))
  };
}

export function fbaSimulation(parameters = {}) {
  const p = { ...SIMULATION_DEFAULTS, ...parameters };
  const steps = finiteNumber(p.NDstep, "NDstep");
  const iterations = finiteNumber(p.Ncal, "Ncal");
  if (!Number.isInteger(steps) || steps < 1) throw new RangeError("NDstep must be a positive integer.");
  if (!Number.isInteger(iterations) || iterations < 1) throw new RangeError("Ncal must be a positive integer.");
  if (p.RoShoSel !== 0 && p.RoShoSel !== 1) throw new RangeError("RoShoSel must be 0 (root) or 1 (shoot).");
  if (p.Dlow <= 0 || p.Dhigh <= 0 || p.DMin <= 0) throw new RangeError("Dlow, Dhigh, and DMin must be greater than zero.");

  const output = [];
  const low = p.Dlow / p.DMin;
  const high = p.Dhigh / p.DMin;
  const logStep = Math.exp(Math.log(high / low) / steps);
  const linearStep = (high - low) / steps;
  const startedAt = Date.now();

  for (let step = 0; step <= steps; step += 1) {
    const normalizedDiameter = p.NLogstep === 1 ? low * logStep ** step : low + step * linearStep;
    const initialDiameter = normalizedDiameter * p.DMin;
    const totals = {
      links: 0, linksSq: 0, length: 0, lengthSq: 0, weight: 0, weightSq: 0,
      twigWeight: 0, branchWeight: 0, woodWeight: 0, leafArea: 0,
      leafWeight: 0, fineRootLength: 0, rootSpecificLength: 0, relativeRootLength: 0
    };

    for (let iteration = 0; iteration < iterations; iteration += 1) {
      const iterationSeed = p.Randseed === null || p.Randseed === undefined
        ? undefined
        : Number(p.Randseed) + step * iterations + iteration;
      const generatedBranches = fbaBranches(initialDiameter, {
        ...p,
        Randseed: iterationSeed
      });
      const branches = typeof p.transformBranches === "function"
        ? p.transformBranches(generatedBranches, initialDiameter, iterationSeed)
        : generatedBranches;
      const shoot = summarizeShootBranches(branches, p);
      let totalLength;
      let totalWeight;
      const leafArea = shoot.leafArea;
      const leafWeight = shoot.leafWeight;
      let fineRootLength = 0;
      let rootSpecificLength = 0;
      let relativeRootLength = 0;

      if (p.RoShoSel === 0) {
        fineRootLength = shoot.finStrucTotal * p.FinrootL;
        const fineRootWeight = fineRootLength / p.Specrol;
        totalLength = shoot.length + fineRootLength;
        totalWeight = shoot.twigWeight + shoot.branchWeight + shoot.woodWeight + fineRootWeight;
        rootSpecificLength = totalWeight > 0 ? totalLength / totalWeight : 0;
        relativeRootLength = totalLength > 0 ? fineRootLength / totalLength : 0;
      } else {
        totalLength = shoot.length;
        totalWeight = shoot.weight;
      }

      totals.links += branches.length;
      totals.linksSq += branches.length ** 2;
      totals.length += totalLength;
      totals.lengthSq += totalLength ** 2;
      totals.weight += totalWeight;
      totals.weightSq += totalWeight ** 2;
      totals.twigWeight += shoot.twigWeight;
      totals.branchWeight += shoot.branchWeight;
      totals.woodWeight += shoot.woodWeight;
      totals.leafArea += leafArea;
      totals.leafWeight += leafWeight;
      totals.fineRootLength += fineRootLength;
      totals.rootSpecificLength += rootSpecificLength;
      totals.relativeRootLength += relativeRootLength;

      if (typeof p.onProgress === "function") {
        p.onProgress((step * iterations + iteration + 1) / ((steps + 1) * iterations), {
          step: step + 1,
          iteration: iteration + 1,
          totalSteps: steps + 1,
          elapsedMs: Date.now() - startedAt
        });
      }
    }

    const meanLinks = totals.links / iterations;
    const meanLength = totals.length / iterations;
    const meanWeight = totals.weight / iterations;
    const sdLinks = sampleStandardDeviation(totals.links, totals.linksSq, iterations);
    const sdLength = sampleStandardDeviation(totals.length, totals.lengthSq, iterations);
    const sdWeight = sampleStandardDeviation(totals.weight, totals.weightSq, iterations);
    const row = {
      Dbh_cm: initialDiameter,
      Number_of_links: meanLinks,
      Total_length_cm: meanLength,
      Total_weight_g: meanWeight,
      Leaf_weight_g: Math.max(0.1, meanWeight -
        totals.twigWeight / iterations -
        totals.branchWeight / iterations -
        totals.woodWeight / iterations),
      Twig_weight_g: totals.twigWeight / iterations,
      Branch_weight_g: totals.branchWeight / iterations,
      Wood_weight_g: totals.woodWeight / iterations,
      cv_Nlinks: meanLinks ? sdLinks / meanLinks : 0,
      cv_length: meanLength ? sdLength / meanLength : 0,
      cv_weight: meanWeight ? sdWeight / meanWeight : 0
    };

    if (p.RoShoSel === 1) {
      row.Leafarea_cm2 = totals.leafArea / iterations;
      row.Leaf_weight_ratio = meanWeight ? (totals.leafWeight / iterations) / meanWeight : 0;
      row.MinCrownRad = Math.log10(Math.sqrt(Math.max(
        0.1,
        row.Leafarea_cm2
      ) / (PI * p.MaxLAICanopy)));
    } else {
      row.Fine_root_length_cm2 = totals.fineRootLength / iterations;
      row.Length_weight = totals.rootSpecificLength / iterations;
      row.Rel_fine_root_length = totals.relativeRootLength / iterations;
    }
    output.push(row);
  }
  return output;
}

function logRegression(rows, xKey, yValues) {
  const pairs = rows.map((row, index) => [Math.log(row[xKey]), Math.log(yValues[index])]);
  if (pairs.some(pair => !Number.isFinite(pair[0]) || !Number.isFinite(pair[1]))) {
    throw new RangeError(`fbaSummary requires positive values for ${xKey} and the response.`);
  }
  const meanX = pairs.reduce((sum, pair) => sum + pair[0], 0) / pairs.length;
  const meanY = pairs.reduce((sum, pair) => sum + pair[1], 0) / pairs.length;
  const sxx = pairs.reduce((sum, pair) => sum + (pair[0] - meanX) ** 2, 0);
  if (sxx === 0) throw new RangeError("fbaSummary requires at least two distinct DBH values.");
  const slope = pairs.reduce((sum, pair) => sum + (pair[0] - meanX) * (pair[1] - meanY), 0) / sxx;
  const intercept = meanY - slope * meanX;
  const residualSumSquares = pairs.reduce((sum, pair) => sum + (pair[1] - intercept - slope * pair[0]) ** 2, 0);
  const sigma = Math.sqrt(residualSumSquares / Math.max(1, pairs.length - 2));
  return { intercept, slope, sigma };
}

function allometricFit(rows, yKey, xKey = "Dbh_cm", scale = 1) {
  return allometricFitValues(rows, rows.map(row => row[yKey]), xKey, scale);
}

function allometricFitValues(rows, values, xKey = "Dbh_cm", scale = 1) {
  const fit = logRegression(rows, xKey, values);
  return {
    intercept: Math.exp(fit.intercept) * Math.exp(fit.sigma ** 2 / 2) / scale,
    slope: fit.slope
  };
}

export function fbaSummary(table) {
  if (!Array.isArray(table) || table.length < 2) {
    throw new TypeError("fbaSummary expects at least two simulation rows.");
  }
  const isShoot = Object.hasOwn(table[0], "Leafarea_cm2");
  const totalWeight = allometricFit(table, "Total_weight_g", "Dbh_cm", 1000);
  const totalLength = allometricFit(table, "Total_length_cm");
  const result = [];
  const add = (variable, value) => result.push({ Variable: variable, Value: value });

  if (isShoot) {
    const branchWeight = allometricFit(table, "Branch_weight_g", "Dbh_cm", 1000);
    const leafWeight = allometricFitValues(
      table,
      table.map(row => row.Leaf_weight_g + row.Twig_weight_g),
      "Dbh_cm",
      1000
    );
    const crownRadius = allometricFit(table, "MinCrownRad", "Dbh_cm", 100);
    const leafRatio = table.reduce((sum, row) => {
      const leavesAndTwigs = row.Leaf_weight_g + row.Twig_weight_g;
      return sum + (leavesAndTwigs ? row.Leaf_weight_g / leavesAndTwigs : 0);
    }, 0) / table.length;
    add("Intercept for total biomass", totalWeight.intercept);
    add("Power for total biomass", totalWeight.slope);
    add("Intercept for branch biomass", branchWeight.intercept);
    add("Power for branch biomass", branchWeight.slope);
    add("Intercept for twig and leaf", leafWeight.intercept);
    add("Power for twig and leaf", leafWeight.slope);
    add("Leaf weight ratio", leafRatio);
    add("Intercept for crown radius", crownRadius.intercept);
    add("Slope for crown radius", crownRadius.slope);
  } else {
    add("Intercept for total root length", totalLength.intercept);
    add("Power for total root length", totalLength.slope);
    add("Intercept for total root weight", totalWeight.intercept);
    add("Power for total root weight", totalWeight.slope);
  }
  return result;
}

export function fbaPlot(table) {
  if (!Array.isArray(table) || table.length === 0) throw new TypeError("fbaPlot expects simulation rows.");
  const isShoot = Object.hasOwn(table[0], "Leafarea_cm2");
  const series = [
    { name: "Total weight", key: "Total_weight_g", marker: "circle" },
    { name: "Total length", key: "Total_length_cm", marker: "triangle" }
  ];
  if (isShoot) series.push({ name: "Leaf area", key: "Leafarea_cm2", marker: "square" });
  return {
    title: `${isShoot ? "Shoot" : "Root"} (log-log scale)`,
    xAxis: { key: "Dbh_cm", label: "Initial Diameter (cm)", scale: "log" },
    yAxis: { scale: "log" },
    series: series.map(item => ({
      ...item,
      data: table
        .filter(row => row[item.key] > 0 && row.Dbh_cm > 0)
        .map(row => ({ x: row.Dbh_cm, y: row[item.key] }))
    }))
  };
}

export function rad2deg(radians) {
  return radians * 180 / PI;
}

export function deg2rad(degrees) {
  return degrees * PI / 180;
}

export function eqDbh(time, dbhMax, k, c) {
  return dbhMax * (1 - Math.exp(-k * time)) ** c;
}

export function eqDbhIncrement(dbh, dbhMax, k, c) {
  return dbh * c * k * ((dbh / dbhMax) ** (-1 / c) - 1);
}

export function eqDbhIncrementMax(dbhMax, k, c) {
  return dbhMax * k * (1 - 1 / c) ** (c - 1);
}

export function eqDbhK(dbhMax, dbhIncrementMax, c) {
  return dbhIncrementMax / (dbhMax * (1 - 1 / c) ** (c - 1));
}

export function eqHeight(dbh, alpha = 0.8, beta = 0.75) {
  return beta * dbh ** alpha;
}

export function eqCrownWidth(dbh, a = 2, b = 0.24) {
  return a + dbh * b;
}

export function generateTriangleIndices(lateral = LATERAL_DIMENSION, vertical = VERTICAL_DIMENSION) {
  if (!Number.isInteger(lateral) || lateral < 3 || !Number.isInteger(vertical) || vertical < 1) {
    throw new RangeError("Triangle dimensions require at least 3 lateral and 1 vertical segment.");
  }
  const indices = [];
  const apex = lateral * vertical;
  for (let v = 0; v < vertical - 1; v += 1) {
    for (let h = 0; h < lateral; h += 1) {
      const next = (h + 1) % lateral;
      const lower = v * lateral + h;
      const lowerNext = v * lateral + next;
      const upper = (v + 1) * lateral + h;
      indices.push(lower, lowerNext, upper);
      indices.push(upper, lowerNext, (v + 1) * lateral + next);
    }
  }
  const topRing = (vertical - 1) * lateral;
  for (let h = 0; h < lateral; h += 1) {
    indices.push(topRing + h, topRing + (h + 1) % lateral, apex);
  }
  return indices;
}

export function generateVBranches({
  crownDepth = 3,
  crownCurveDepth = 2,
  crownRadius = 1,
  crownRadiusInitAngle = 0,
  crownType = "round",
  lateralDimension = LATERAL_DIMENSION,
  verticalDimension = VERTICAL_DIMENSION
} = {}) {
  let heights = null;
  let radii;
  if (Array.isArray(crownRadius)) {
    if (crownRadius.length && typeof crownRadius[0] === "object") {
      heights = crownRadius.map(point => point.height);
      radii = crownRadius.map(point => point.radius);
    } else {
      radii = crownRadius;
    }
  } else {
    radii = [crownRadius];
  }
  if (!radii.length || radii.some(radius => !Number.isFinite(radius) || radius < 0)) {
    throw new RangeError("crownRadius must contain one or more finite, nonnegative radii.");
  }
  const radiusCount = radii.length;
  const rangeLatDim = lateralDimension / radiusCount;
  const rangeFactor = radii.map((_, index) => index * rangeLatDim);
  const hHalf = heights && heights.map(height => crownDepth - height);
  const hMax = heights && heights.map((height, index) => Math.max(height, hHalf[index]));
  const result = [];

  for (let verticalIndex = 1; verticalIndex <= verticalDimension; verticalIndex += 1) {
    for (let horizontalIndex = 1; horizontalIndex <= lateralDimension; horizontalIndex += 1) {
      const horizontalAngle = (horizontalIndex - 1) * 2 * PI / lateralDimension + crownRadiusInitAngle;
      const index1 = Math.min(radiusCount - 1, Math.floor((horizontalIndex - 1) / rangeLatDim));
      let horizontalRadius;
      let radiusAtMaxHeight = crownDepth - crownCurveDepth;
      let maxHeightScale = Math.max(crownCurveDepth, radiusAtMaxHeight);
      if (rangeLatDim <= 1) {
        horizontalRadius = radii[index1];
        if (heights) {
          radiusAtMaxHeight = heights[index1];
          maxHeightScale = hMax[index1];
        }
      } else {
        const index2 = (index1 + 1) % radiusCount;
        const weight = (horizontalIndex - rangeFactor[index1] - 1) / rangeLatDim;
        horizontalRadius = radii[index1] + (radii[index2] - radii[index1]) * weight;
        if (heights) {
          radiusAtMaxHeight = heights[index1] + (heights[index2] - heights[index1]) * weight;
          maxHeightScale = hMax[index1] + (hMax[index2] - hMax[index1]) * weight;
        }
      }

      const height = (verticalIndex - 1) * crownDepth / verticalDimension;
      const verticalSteps = Math.abs(height - radiusAtMaxHeight) / (maxHeightScale || 1);
      let horizontalLength;
      if (crownType === "pointed") {
        horizontalLength = horizontalRadius * Math.cos(PI / 2 * verticalSteps);
      } else if (crownType === "sharp") {
        horizontalLength = horizontalRadius * (1 - verticalSteps);
      } else {
        horizontalLength = Math.sqrt(Math.max(0, horizontalRadius ** 2 -
          (verticalSteps * horizontalRadius) ** 2));
      }
      result.push({
        hor_id: horizontalIndex,
        ver_id: verticalIndex,
        x: -horizontalLength * Math.cos(horizontalAngle),
        y: horizontalLength * Math.sin(horizontalAngle),
        z: height
      });
    }
  }
  result.push({ hor_id: 0, ver_id: 0, x: 0, y: 0, z: crownDepth });
  return result;
}

export function generateBranchesBase() {
  return Array.from({ length: VERTICAL_DIMENSION * LATERAL_DIMENSION }, (_, index) => ({
    hor_id: index % LATERAL_DIMENSION + 1,
    ver_id: Math.floor(index / LATERAL_DIMENSION) + 1,
    br_id: index + 1
  }));
}

export function getDtaper(dbh, height, totalHeight, taper = 1.6, bh = 1.3) {
  const diameterSquared = dbh ** 2 * (totalHeight - height) / (totalHeight - bh);
  return Math.sqrt(Math.max(1, diameterSquared));
}

export function isBlank(value, falseTriggers = false) {
  if (typeof value === "function") return false;
  if (value === null || value === undefined) return true;
  const values = Array.isArray(value) ? value : [value];
  if (!values.length) return true;
  if (values.every(item => item === null || item === undefined ||
      (typeof item === "number" && Number.isNaN(item))) ||
      values.every(item => item === "")) {
    return true;
  }
  return falseTriggers && values.every(item => !item);
}

function distance3d(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
}

export function generateRealisticBranches(tree, random = makeRandom()) {
  const crownBaseHeight = tree.crown_base_height;
  const crownRadius = tree.crown_radius_avg / 6;
  const stemLengths = [crownBaseHeight, ...Array(5).fill((tree.height - crownBaseHeight) / 5)];
  let cumulativeHeight = 0;
  const branches = stemLengths.map((length, index) => {
    const startHeight = cumulativeHeight;
    cumulativeHeight += length;
    const diameter1 = getDtaper(tree.dbh, startHeight, tree.height);
    return {
      LinkNumber: index + 1,
      Length: length,
      Diam1: diameter1 / 100,
      Diam2: index === 5 ? 0.01 : getDtaper(tree.dbh, cumulativeHeight, tree.height) / 100,
      ConnectedTo: index,
      VerAng: index === 0 ? 0 : random.uniform() * 5 * PI / 180,
      RotAng: index === 0 ? 0 : random.uniform() * 2 * PI,
      TopX: 0,
      TopY: cumulativeHeight,
      TopZ: 0
    };
  });

  const vbranches = tree.vbranches;
  const parentSpecs = Array.from({ length: 15 }, (_, index) => ({
    id: index + 7,
    parent: Math.floor(index / 3) + 1,
    ver_id: [2, 6, 9, 12, 14][Math.floor(index / 3)],
    hor_id: [5, 10, 15, 3, 8, 13, 1, 6, 11, 4, 9, 14, 2, 7, 12][index]
  }));
  const byGrid = new Map(vbranches.map(branch => [`${branch.ver_id}:${branch.hor_id}`, branch]));
  const stemsById = new Map(branches.map(branch => [branch.LinkNumber, branch]));
  const branchSegments = [];
  const leaves = [];

  for (const spec of parentSpecs) {
    const tip = byGrid.get(`${spec.ver_id}:${spec.hor_id}`);
    const parent = stemsById.get(spec.parent);
    if (!tip || !parent) continue;
    const end = { x: tip.x, y: tip.z + crownBaseHeight, z: tip.y };
    const start = { x: parent.TopX, y: parent.TopY, z: parent.TopZ };
    const length = distance3d(start, end);
    const verticalAngle = length ? Math.acos(Math.max(-1, Math.min(1, (end.y - start.y) / length))) : 0;
    const rotationAngle = Math.atan2(end.z, end.x) + (end.x < 0 ? PI : 0) + PI;
    const dx = -Math.sin(verticalAngle) * length * Math.cos(rotationAngle);
    const dz = Math.sin(verticalAngle) * length * Math.sin(rotationAngle);
    const middle = { x: dx / 2, y: start.y + (end.y - start.y) / 2, z: dz / 2 };
    branchSegments.push({
      LinkNumber: spec.id,
      Length: length,
      Diam1: parent.Diam2 * 0.7,
      Diam2: 0.01,
      ConnectedTo: spec.parent,
      VerAng: verticalAngle,
      RotAng: rotationAngle,
      TopX: middle.x,
      TopY: middle.y,
      TopZ: middle.z
    });
    leaves.push(
      { x: dx * 0.7, y: end.y - (start.y - crownBaseHeight) * 0.2, z: dz * 0.7 },
      middle
    );
  }
  leaves.push({ x: 0, y: crownBaseHeight + (tree.height - crownBaseHeight) * 0.8, z: 0 });

  const twigs = branchSegments.map(branch => ({
    ...branch,
    LinkNumber: branch.LinkNumber + 15,
    ConnectedTo: branch.LinkNumber,
    Length: branch.Length / 2,
    Diam1: branch.Diam1 * 0.4
  }));
  const twigTips = twigs.map(twig => {
    let verticalAngle = random.normal(twig.VerAng, PI / 8);
    if ([6, 7, 8].includes(twig.ConnectedTo)) verticalAngle = ((verticalAngle % (PI / 2)) + PI / 2) % (PI / 2);
    const rotationAngle = random.normal(twig.RotAng, PI / 3);
    const length = twig.Length - crownRadius;
    const x = twig.TopX - Math.sin(verticalAngle) * length * Math.cos(rotationAngle) * 0.7;
    const y = twig.TopY + Math.cos(verticalAngle) * length - (twig.TopY - crownBaseHeight) * 0.2;
    const z = twig.TopZ + Math.sin(verticalAngle) * length * Math.sin(rotationAngle) * 0.7;
    return { ...twig, VerAng: verticalAngle, RotAng: rotationAngle, x, y, z };
  });
  leaves.push(...twigTips.map(({ x, y, z }) => ({ x, y, z })));

  branches.push(...branchSegments, ...twigs, ...twigs.map(twig => ({
    ...twig,
    LinkNumber: twig.LinkNumber + 15
  })));
  return { branches, leaves };
}

export function generateTree({
  dbh = 15,
  height = null,
  crownBaseHeight = null,
  crownWidthMaxHeight = null,
  crownRadius = null,
  crownType = "round",
  crownRadiusInitAngle = 0,
  branches = null,
  seed = null
} = {}) {
  height = height ?? eqHeight(dbh);
  crownBaseHeight = crownBaseHeight ?? height / 2;
  const crownDepth = height - crownBaseHeight;
  crownRadius = crownRadius ?? eqCrownWidth(dbh) / 2;
  crownWidthMaxHeight = crownWidthMaxHeight ?? crownBaseHeight + crownDepth / 3;
  const crownCurveDepth = height - crownWidthMaxHeight;
  const vbranches = generateVBranches({
    crownRadius,
    crownDepth,
    crownCurveDepth,
    crownRadiusInitAngle,
    crownType
  });
  const crownTips = vbranches.map(branch => ({
    ...branch,
    z: branch.z + crownBaseHeight
  }));
  const crownRadii = Array.isArray(crownRadius)
    ? crownRadius.map(point => typeof point === "number" ? point : point.radius)
    : [crownRadius];
  const tree = {
    dbh,
    height,
    crown_base_height: crownBaseHeight,
    crown_radius: Array.isArray(crownRadius) ? crownRadius : [crownRadius],
    crown_radius_avg: crownRadii.reduce((sum, value) => sum + value, 0) / crownRadii.length,
    crown_radius_max: Math.max(...crownRadii),
    vbranches,
    vertices: crownTips.flatMap(branch => [branch.x, branch.y, branch.z]),
    indices: generateTriangleIndices(),
    crown_color: "#A52A2A",
    is_branch_capped: false
  };
  if (branches) {
    tree.branches = branches;
    tree.leaves = [];
  } else {
    Object.assign(tree, generateRealisticBranches(tree, makeRandom(seed)));
  }
  return tree;
}

function normalizeTreeRows(treeRows) {
  if (Array.isArray(treeRows)) return treeRows;
  if (treeRows && typeof treeRows === "object") {
    const keys = Object.keys(treeRows);
    const length = Math.max(0, ...keys.map(key => Array.isArray(treeRows[key]) ? treeRows[key].length : 0));
    return Array.from({ length }, (_, index) =>
      Object.fromEntries(keys.map(key => [key, Array.isArray(treeRows[key]) ? treeRows[key][index] : treeRows[key]]))
    );
  }
  throw new TypeError("branches must be an array of rows or a column-oriented object.");
}

export function readBranches(input) {
  let headers;
  let values;
  if (typeof input === "string") {
    const lines = input.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) throw new RangeError("Branch input has no data rows.");
    headers = lines[0].split("\t").map(value => value.trim());
    values = lines.slice(1).map(line => line.split("\t"));
  } else if (Array.isArray(input)) {
    if (!input.length) return [];
    headers = Object.keys(input[0]);
    values = input.map(row => headers.map(header => row[header]));
  } else {
    throw new TypeError("readBranches expects a tab-separated string or an array of row objects.");
  }
  const alias = new Map(headers.map((name, index) => [name === "VertAng" ? "VerAng" : name, index]));
  const standardHeaders = ["LinkNumber", "Length", "Diam1", "Diam2", "ConnectedTo", "FinStruc"];
  if (standardHeaders.some(header => !alias.has(header))) {
    if (headers.length < standardHeaders.length) throw new TypeError("Branch data requires LinkNumber, Length, Diam1, Diam2, ConnectedTo, and FinStruc.");
    standardHeaders.forEach((header, index) => alias.set(header, index));
  }
  const number = (row, key, fallback = 0) => {
    const index = alias.get(key);
    const value = index === undefined ? fallback : Number(row[index]);
    if (!Number.isFinite(value)) throw new TypeError(`Branch column ${key} contains a nonnumeric value.`);
    return value;
  };
  const branches = values.map((row, index) => ({
    LinkNumber: number(row, "LinkNumber", index + 1),
    Length: number(row, "Length") / 100,
    Diam1: number(row, "Diam1") / 100,
    Diam2: number(row, "Diam2") / 100,
    ConnectedTo: number(row, "ConnectedTo"),
    FinStruc: number(row, "FinStruc"),
    VerAng: deg2rad(number(row, "VerAng")),
    RotAng: deg2rad(number(row, "RotAng"))
  }));
  const byId = new Map();
  for (const branch of branches) {
    if (branch.ConnectedTo === 0) {
      branch.TopX = 0;
      branch.TopY = branch.Length;
      branch.TopZ = 0;
    } else {
      const parent = byId.get(branch.ConnectedTo);
      if (!parent) throw new RangeError(`Branch ${branch.LinkNumber} refers to missing or later parent ${branch.ConnectedTo}.`);
      branch.TopY = parent.TopY + Math.cos(branch.VerAng) * branch.Length;
      branch.TopX = parent.TopX - Math.sin(branch.VerAng) * branch.Length * Math.cos(branch.RotAng);
      branch.TopZ = parent.TopZ + Math.sin(branch.VerAng) * branch.Length * Math.sin(branch.RotAng);
    }
    byId.set(branch.LinkNumber, branch);
  }
  return branches;
}

export function getSpecies({
  speciesName = "Default",
  crown = { shape: "round", porosity: 0.5, legend_color: "#A52A2A" },
  leaf = { shape: "elliptic", nclump: 15, size: 0.1, replication: 1, blending_color: null },
  branches = {
    ...TREE_DEFAULTS
  }
} = {}) {
  return { species: speciesName, leaf: { ...leaf }, branches: { ...branches }, crown: { ...crown } };
}

export function constructTree(branchData, species = getSpecies(), { seed = null } = {}) {
  const branches = normalizeTreeRows(branchData).map(branch => ({
    ...branch,
    LinkNumber: Number(branch.LinkNumber),
    ConnectedTo: Number(branch.ConnectedTo),
    Length: Number(branch.Length),
    Diam1: Number(branch.Diam1),
    Diam2: Number(branch.Diam2),
    FinStruc: Number(branch.FinStruc ?? 0),
    VerAng: 0,
    RotAng: 0,
    TopX: 0,
    TopY: 0,
    TopZ: 0,
    Level: 0
  }));
  if (!branches.length || branches[0].ConnectedTo !== 0) {
    throw new RangeError("constructTree requires a root branch first (ConnectedTo = 0).");
  }
  const random = makeRandom(seed);
  const root = branches[0];
  root.TopY = root.Length;
  root.Level = 1;
  const byId = new Map();
  const childrenByParent = new Map();
  for (const branch of branches) {
    byId.set(branch.LinkNumber, branch);
    if (branch.ConnectedTo === 0) continue;
    let siblings = childrenByParent.get(branch.ConnectedTo);
    if (!siblings) {
      siblings = [];
      childrenByParent.set(branch.ConnectedTo, siblings);
    }
    siblings.push(branch);
  }
  const parentIds = [...childrenByParent.keys()].sort((a, b) => a - b);
  const degrees = (value, fallback) => deg2rad(Number(value ?? fallback));
  const ortho = degrees(species.branches?.ortho_bending_angle ?? species.branches?.ortho_angle, 5);
  const orthoSd = degrees(species.branches?.bending_var_angle ?? species.branches?.ortho_angle_sd, 5);
  const plagio = degrees(species.branches?.plagio_max_angle ?? species.branches?.plagio_angle, 60);
  const plagioSd = degrees(species.branches?.bending_var_angle ?? species.branches?.plagio_angle_sd, 5);
  const twig = degrees(species.branches?.twig_angle, 60);

  for (const parentId of parentIds) {
    const parent = byId.get(parentId);
    if (!parent) throw new RangeError(`Branch parent ${parentId} is not present.`);
    const siblings = childrenByParent.get(parentId).sort((a, b) => b.Diam1 - a.Diam1);
    const largest = siblings[0];
    largest.Level = parent.Level;
    siblings.slice(1).forEach(branch => { branch.Level = parent.Level + 1; });
    let previousOrthoRotation = 0;
    let previousRotation = 0;

    for (const branch of siblings) {
      let verticalAngle;
      let rotationAngle;
      if (branch === largest) {
        if (branch.Level === 1) {
          verticalAngle = Math.abs(random.normal(ortho, orthoSd));
          rotationAngle = random.normal(previousOrthoRotation + PI, deg2rad(120));
          previousOrthoRotation = rotationAngle;
        } else {
          verticalAngle = random.normal(parent.VerAng, deg2rad(5));
          rotationAngle = random.normal(parent.RotAng, deg2rad(5));
        }
      } else if (branch.Level === 2) {
        const ratio = parent.Diam2 ? 1 - (branch.Diam1 / parent.Diam2) ** 2 : 1;
        verticalAngle = random.normal(plagio * ratio, plagioSd);
        rotationAngle = random.normal(previousRotation + PI, deg2rad(120));
        previousRotation = rotationAngle;
      } else {
        verticalAngle = random.normal(twig, deg2rad(5));
        rotationAngle = random.normal(parent.RotAng, deg2rad(90));
      }
      branch.VerAng = verticalAngle;
      branch.RotAng = rotationAngle;
      branch.TopY = parent.TopY + Math.cos(verticalAngle) * branch.Length;
      branch.TopX = parent.TopX - Math.sin(verticalAngle) * branch.Length * Math.cos(rotationAngle);
      branch.TopZ = parent.TopZ + Math.sin(verticalAngle) * branch.Length * Math.sin(rotationAngle);
    }
  }

  let crownBaseHeight = root.Length;
  let height = -Infinity;
  const boundaryBySector = new Map();
  for (const branch of branches) {
    if (branch.TopY < crownBaseHeight) crownBaseHeight = branch.TopY;
    if (branch.TopY > height) height = branch.TopY;
    const radius = Math.hypot(branch.TopZ, branch.TopX);
    const angle = Math.atan2(branch.TopZ, branch.TopX);
    const sector = Math.round((angle + PI) * 3);
    const existing = boundaryBySector.get(sector);
    if (!existing || radius > existing.radius) {
      boundaryBySector.set(sector, { x: branch.TopX, height: branch.TopY, z: branch.TopZ, radius, angle, sector });
    }
  }
  const boundary = [...boundaryBySector.values()].sort((a, b) => a.sector - b.sector);
  if (!boundary.length) throw new RangeError("Could not calculate crown boundary from branch coordinates.");
  const crownRadius = boundary.map(point => ({ radius: point.radius, height: point.height - crownBaseHeight }));
  let crownRadiusMax = -Infinity;
  let crownRadiusMaxHeight = boundary[0].height;
  for (const point of boundary) {
    if (point.radius > crownRadiusMax) {
      crownRadiusMax = point.radius;
      crownRadiusMaxHeight = point.height;
    }
  }
  const crownCurveDepth = height - crownRadiusMaxHeight;
  const crownDepth = height - crownBaseHeight;
  const nClump = Math.max(1, Number(species.leaf?.nclump ?? 15));
  const leaves = [];
  for (const branch of branches) {
    if (branch.FinStruc <= 0) continue;
    const repetitions = Math.max(0, Math.round(branch.FinStruc / nClump));
    for (let index = 0; index < repetitions; index += 1) {
      leaves.push({ x: branch.TopX, y: branch.TopY, z: branch.TopZ });
    }
  }
  const vbranches = generateVBranches({
    crownRadius,
    crownDepth,
    crownCurveDepth,
    crownType: species.crown?.shape ?? "round"
  });
  const crownVertices = vbranches.map(branch => ({
    x: branch.x,
    y: branch.y,
    z: branch.z + crownBaseHeight
  }));
  const tree = {
    dbh: root.Diam1 * 100,
    crown_base_height: crownBaseHeight,
    height,
    branches,
    crown_radius: crownRadius,
    branches_projection: boundary.map(point => ({ x: point.x, z: point.z })),
    crown_width: boundary.reduce((sum, point) => sum + point.radius, 0) / boundary.length * 2,
    crown_radius_max: crownRadiusMax,
    crown_depth: crownDepth,
    crown_curve_depth: crownCurveDepth,
    leaves,
    vbranches,
    vertices: crownVertices.flatMap(point => [point.x, point.y, point.z]),
    indices: generateTriangleIndices()
  };
  return { species, trees: [tree] };
}

export function plantTrees(treeData, species = getSpecies(), area = [100, 100], { seed = null } = {}) {
  if (!Array.isArray(area) || area.length !== 2 || area.some(value => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError("area must contain positive width and height values.");
  }
  const random = makeRandom(seed);
  const records = Array.isArray(treeData)
    ? treeData.map(value => typeof value === "number" ? { dbh: value } : { ...value })
    : treeData && Array.isArray(treeData.dbh)
      ? treeData.dbh.map((dbh, index) => Object.fromEntries(
        Object.entries(treeData).map(([key, values]) => [key, Array.isArray(values) ? values[index] : values])
      ))
      : null;
  if (!records) throw new TypeError("treeData must be an array of DBH values or tree records.");
  const trees = records.map((record, index) => {
    if (!(Number(record.dbh) > 0)) throw new RangeError(`Tree ${index + 1} must have a positive dbh.`);
    const crownRadius = record.crown_radius;
    const tree = generateTree({
      dbh: Number(record.dbh),
      height: record.height ?? null,
      crownBaseHeight: record.crown_base_height ?? null,
      crownWidthMaxHeight: record.crown_width_max_height ?? null,
      crownRadius,
      crownType: species.crown?.shape ?? "round",
      seed: random.uniform() * 0xffffffff
    });
    tree.x = record.x == null ? random.uniform() * area[0] : Number(record.x);
    tree.y = record.y == null ? random.uniform() * area[1] : Number(record.y);
    tree.id = record.id ?? index + 1;
    return tree;
  });
  return { area: [...area], species_trees: [{ species, trees }] };
}

export function plotForest(forest, setting = {}, mode = "trees") {
  return { forest, setting: { ...setting, mode }, mode };
}

export function plotSpeciesTrees(speciesTrees, setting = {}, mode = "trees") {
  const tree = speciesTrees?.trees?.[0];
  if (!tree) throw new TypeError("speciesTrees must contain at least one tree.");
  const plotDiameter = Math.ceil(tree.crown_radius_max) * 2;
  const plotSetting = {
    ...setting,
    camera_dist: plotDiameter * 1.5,
    camera_height: tree.height / 2,
    camera_height_lookat: tree.height / 2,
    is_sky: false,
    is_ground: false,
    is_hemiphot: false
  };
  return plotForest({
    area: [plotDiameter, plotDiameter],
    species_trees: [speciesTrees]
  }, plotSetting, mode);
}

function setCylinderAxis(mesh, start, end, BABYLON) {
  const direction = end.subtract(start).normalize();
  mesh.position = start.add(end).scale(0.5);
  const axis = BABYLON.Vector3.Cross(BABYLON.Axis.Y, direction);
  if (axis.lengthSquared() < 1e-10) {
    mesh.rotationQuaternion = direction.y < 0
      ? BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X, PI)
      : BABYLON.Quaternion.Identity();
  } else {
    axis.normalize();
    mesh.rotationQuaternion = BABYLON.Quaternion.RotationAxis(
      axis,
      Math.acos(Math.max(-1, Math.min(1, direction.y)))
    );
  }
}

export function renderForest(scene, forest, BABYLON, options = {}) {
  if (!scene || !BABYLON) throw new TypeError("renderForest requires a Babylon.js scene and namespace.");
  const createdMeshes = [];
  const showCanopy = options.showCanopy ?? true;
  const showLeaves = options.showLeaves ?? true;
  const speciesGroups = forest.species_trees ?? forest.speciesTrees ?? [];
  for (const group of speciesGroups) {
    const species = group.species ?? getSpecies();
    for (const tree of group.trees ?? []) {
      const branchMaterial = new BABYLON.StandardMaterial(`fba-branch-${createdMeshes.length}`, scene);
      branchMaterial.diffuseColor = BABYLON.Color3.FromHexString(species.crown?.legend_color ?? "#795438");
      const ends = new Map();
      for (const branch of tree.branches ?? []) {
        const parent = branch.ConnectedTo ? ends.get(branch.ConnectedTo) : new BABYLON.Vector3(0, 0, 0);
        if (!parent) throw new RangeError(`Branch ${branch.LinkNumber} has no resolved parent endpoint.`);
        const verticalAngle = Number(branch.VerAng ?? 0);
        const rotationAngle = Number(branch.RotAng ?? 0);
        const length = Number(branch.Length);
        if (!Number.isFinite(length) || length < 0) {
          throw new RangeError(`Branch ${branch.LinkNumber} has an invalid length.`);
        }
        const endpoint = parent.add(new BABYLON.Vector3(
          -Math.sin(verticalAngle) * length * Math.cos(rotationAngle),
          Math.cos(verticalAngle) * length,
          Math.sin(verticalAngle) * length * Math.sin(rotationAngle)
        ));
        ends.set(branch.LinkNumber, endpoint);
        if (length <= 0) continue;
        const mesh = BABYLON.MeshBuilder.CreateCylinder(`fba-link-${branch.LinkNumber}`, {
          height: length,
          diameterBottom: Math.max(0, branch.Diam1 ?? 0.01),
          diameterTop: Math.max(0, branch.Diam2 ?? branch.Diam1 ?? 0.01),
          tessellation: 6
        }, scene);
        setCylinderAxis(mesh, parent, endpoint, BABYLON);
        mesh.material = branchMaterial;
        if (Number.isFinite(tree.x)) mesh.position.x += tree.x;
        if (Number.isFinite(tree.y)) mesh.position.z += tree.y;
        createdMeshes.push(mesh);
      }
      if (showCanopy && tree.vertices?.length && tree.indices?.length) {
        const canopy = new BABYLON.Mesh(`fba-crown-${createdMeshes.length}`, scene);
        const vertexData = new BABYLON.VertexData();
        vertexData.positions = [];
        for (let index = 0; index < tree.vertices.length; index += 3) {
          vertexData.positions.push(tree.vertices[index], tree.vertices[index + 2], tree.vertices[index + 1]);
        }
        vertexData.indices = tree.indices;
        vertexData.normals = [];
        BABYLON.VertexData.ComputeNormals(vertexData.positions, vertexData.indices, vertexData.normals);
        vertexData.applyToMesh(canopy);
        const canopyMaterial = new BABYLON.StandardMaterial(`fba-crown-material-${createdMeshes.length}`, scene);
        canopyMaterial.diffuseColor = BABYLON.Color3.FromHexString(species.crown?.legend_color ?? "#A52A2A");
        canopyMaterial.alpha = 0.35;
        canopyMaterial.backFaceCulling = false;
        canopy.material = canopyMaterial;
        if (Number.isFinite(tree.x)) canopy.position.x = tree.x;
        if (Number.isFinite(tree.y)) canopy.position.z = tree.y;
        createdMeshes.push(canopy);
      }
      if (showLeaves && Array.isArray(tree.leaves)) {
        const leafMaterial = new BABYLON.StandardMaterial(`fba-leaf-material-${createdMeshes.length}`, scene);
        leafMaterial.diffuseColor = BABYLON.Color3.FromHexString(species.leaf?.blending_color ?? "#66874d");
        for (const leaf of tree.leaves) {
          const mesh = BABYLON.MeshBuilder.CreateSphere(`fba-leaf-${createdMeshes.length}`, {
            diameter: Number(species.leaf?.size ?? 0.1),
            segments: 4
          }, scene);
          mesh.position.set(
            leaf.x + (tree.x ?? 0),
            leaf.y,
            leaf.z + (tree.y ?? 0)
          );
          mesh.material = leafMaterial;
          createdMeshes.push(mesh);
        }
      }
    }
  }
  return createdMeshes;
}
