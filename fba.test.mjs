import test from "node:test";
import assert from "node:assert/strict";
import {
  constructTree,
  fbaBranches,
  fbaPlot,
  fbaSimulation,
  fbaSingleTreeSimulation,
  fbaSummary,
  generateTriangleIndices,
  generateTree,
  getSpecies,
  isBlank,
  plantTrees,
  readBranches,
  SIMULATION_DEFAULTS,
  TREE_DEFAULTS
} from "./fba.mjs";

test("FBA branch generation is seeded, linked, and returns metre dimensions", () => {
  const first = fbaBranches(10, { Randseed: 42 });
  const second = fbaBranches(10, { Randseed: 42 });

  assert.deepEqual(first, second);
  assert.equal(first[0].ConnectedTo, 0);
  assert.equal(first[0].Diam1, 0.1);
  assert.ok(first.length > 1);
  for (const branch of first.slice(1)) {
    assert.ok(first[branch.ConnectedTo - 1]);
    assert.ok(branch.Length >= 0);
    assert.ok(branch.Diam1 >= 0);
    assert.ok(branch.Diam2 >= 0);
  }
});

test("tree constructors produce finite branch, crown, and leaf geometry", () => {
  const species = getSpecies();
  const branches = fbaBranches(10, { Randseed: 8 });
  const constructed = constructTree(branches, species, { seed: 7 }).trees[0];
  const procedural = generateTree({ dbh: 15, seed: 7 });

  assert.equal(constructed.branches.length, branches.length);
  assert.ok(constructed.leaves.length > 0);
  assert.ok(constructed.vertices.every(Number.isFinite));
  assert.ok(constructed.indices.every(index => index >= 0 && index < constructed.vertices.length / 3));
  assert.equal(generateTriangleIndices().length, 1305);
  assert.equal(procedural.branches.length, 51);
  assert.ok(procedural.leaves.length > 0);
});

test("tree construction assigns branch levels and angles from species orientation parameters", () => {
  const branches = [
    { LinkNumber: 1, Length: 1, Diam1: 0.2, Diam2: 0.18, ConnectedTo: 0, FinStruc: 0 },
    { LinkNumber: 2, Length: 0.5, Diam1: 0.1, Diam2: 0.09, ConnectedTo: 1, FinStruc: 0 },
    { LinkNumber: 3, Length: 0.4, Diam1: 0.08, Diam2: 0.07, ConnectedTo: 1, FinStruc: 0 },
    { LinkNumber: 4, Length: 0.3, Diam1: 0.04, Diam2: 0.03, ConnectedTo: 3, FinStruc: 0 },
    { LinkNumber: 5, Length: 0.2, Diam1: 0.03, Diam2: 0.02, ConnectedTo: 3, FinStruc: 0 }
  ];
  const defaultTree = constructTree(branches, getSpecies({ branches: { ...TREE_DEFAULTS } }), { seed: 12 }).trees[0];
  const adjustedTree = constructTree(branches, getSpecies({
    branches: {
      ...TREE_DEFAULTS,
      plagio_max_angle: 25,
      ortho_bending_angle: 20,
      bending_var_angle: 12,
      twig_angle: 20
    }
  }), { seed: 12 }).trees[0];

  assert.deepEqual(defaultTree.branches.map(branch => branch.Level), [1, 1, 2, 2, 3]);
  assert.ok(defaultTree.branches.every(branch =>
    Number.isFinite(branch.VerAng) && Number.isFinite(branch.RotAng)
  ));
  assert.notEqual(defaultTree.branches[1].VerAng, adjustedTree.branches[1].VerAng);
  assert.notEqual(defaultTree.branches[2].VerAng, adjustedTree.branches[2].VerAng);
  assert.notEqual(defaultTree.branches[4].VerAng, adjustedTree.branches[4].VerAng);
});

test("branch table import and forest planting return browser-ready models", () => {
  const table = [
    "LinkNumber\tLength\tDiam1\tDiam2\tConnectedTo\tFinStruc\tVertAng\tRotAng",
    "1\t100\t20\t18\t0\t0\t0\t0",
    "2\t50\t10\t8\t1\t12\t45\t90"
  ].join("\n");
  const branches = readBranches(table);
  const tree = constructTree(branches, getSpecies(), { seed: 1 }).trees[0];
  const forest = plantTrees([10, 15], getSpecies(), [20, 20], { seed: 1 });

  assert.equal(branches[0].Length, 1);
  assert.equal(branches[1].ConnectedTo, 1);
  assert.equal(tree.branches.length, 2);
  assert.equal(forest.species_trees[0].trees.length, 2);
});

test("blank-value helper follows null, empty, and optional false triggers", () => {
  assert.equal(isBlank(null), true);
  assert.equal(isBlank(["", ""]), true);
  assert.equal(isBlank([0, false], true), true);
  assert.equal(isBlank(() => {}, true), false);
});

test("simulation rows feed summary and log-log plot descriptors", () => {
  const simulation = fbaSimulation({
    NDstep: 2,
    Ncal: 2,
    Dlow: 2,
    Dhigh: 4,
    Randseed: 7
  });
  const summary = fbaSummary(simulation);
  const plot = fbaPlot(simulation);

  assert.equal(simulation.length, 3);
  assert.equal(summary.length, 9);
  assert.equal(plot.title, "Shoot (log-log scale)");
  assert.equal(plot.series.length, 3);
  assert.ok(simulation.every(row => row.Number_of_links > 0));
});

test("single-tree simulation returns FBA shoot metrics and repeatable variation estimates", () => {
  const parameters = { Ncal: 3, Randseed: 21 };
  const first = fbaSingleTreeSimulation(10, parameters);
  const second = fbaSingleTreeSimulation(10, parameters);
  const matchingSimulation = fbaSimulation({
    ...parameters,
    NDstep: 1,
    Dlow: 10,
    Dhigh: 10
  })[0];
  const metricParameters = { ...SIMULATION_DEFAULTS, ...parameters };
  const expectedMass = { twig: 0, branch: 0, wood: 0 };
  let expectedLengthCm = 0;
  for (let iteration = 0; iteration < parameters.Ncal; iteration += 1) {
    const branches = fbaBranches(10, {
      ...metricParameters,
      Randseed: parameters.Randseed + iteration
    });
    for (const branch of branches) {
      const diameterCm = branch.Diam1 * 100;
      const volumeCm3 = Math.PI * branch.Length *
        (branch.Diam1 ** 2 + branch.Diam2 ** 2 + branch.Diam1 * branch.Diam2) / 12 * 1e6;
      if (diameterCm <= metricParameters.MaxDiamTwig) {
        expectedMass.twig += volumeCm3 * metricParameters.DWperVTwig / parameters.Ncal;
        expectedLengthCm += branch.Length * 100 / parameters.Ncal;
      }
      if (diameterCm <= metricParameters.MaxDiamBranch) {
        expectedMass.branch += volumeCm3 * metricParameters.DWperVBranch / parameters.Ncal;
        expectedLengthCm += branch.Length * 100 / parameters.Ncal;
      }
      if (diameterCm > metricParameters.MaxDiamBranch) {
        expectedMass.wood += volumeCm3 * metricParameters.DWperVWood / parameters.Ncal;
        expectedLengthCm += branch.Length * 100 / parameters.Ncal;
      }
    }
  }
  const expectedKeys = [
    "Number_of_links", "Total_length_cm", "Total_weight_g", "Leaf_weight_g",
    "Twig_weight_g", "Branch_weight_g", "Wood_weight_g", "cv_Nlinks",
    "cv_length", "cv_weight", "Leafarea_cm2", "Leaf_weight_ratio", "MinCrownRad"
  ];

  assert.deepEqual(first, second);
  assert.ok(expectedKeys.every(key => Number.isFinite(first[key])));
  for (const key of expectedKeys) {
    assert.ok(
      Math.abs(first[key] - matchingSimulation[key]) <=
        1e-12 * Math.max(1, Math.abs(matchingSimulation[key])),
      `${key} should agree with fbaSimulation at the same DBH`
    );
  }
  assert.ok(first.Number_of_links > 0);
  assert.ok(first.Total_weight_g > 0);
  assert.ok(first.Wood_weight_g > 0);
  const isClose = (actual, expected) =>
    Math.abs(actual - expected) <= 1e-12 * Math.max(1, Math.abs(expected));
  assert.ok(isClose(first.Twig_weight_g, expectedMass.twig));
  assert.ok(isClose(first.Branch_weight_g, expectedMass.branch));
  assert.ok(isClose(first.Wood_weight_g, expectedMass.wood));
  assert.ok(isClose(first.Total_length_cm, expectedLengthCm));
  assert.ok(isClose(
    first.Total_weight_g,
    first.Leaf_weight_g + expectedMass.twig + expectedMass.branch + expectedMass.wood
  ));
  assert.ok(first.Leafarea_cm2 > 0);
  assert.ok(first.MinCrownRad > 0);
  assert.throws(() => fbaSingleTreeSimulation(10, { Ncal: 1 }), /at least 2/);
});
