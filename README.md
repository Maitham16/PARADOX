# PARADOX

A branching clock for a fictional harbor. Run a 96-hour storm, go back, change a gate for one hour and compare the two futures side by side.

## Open

Extract [the complete source](https://github.com/Maitham16/PARADOX/archive/refs/heads/main.zip) and open index.html in a WebGL 2 browser. No packages, network access or server are needed. The [starter](https://github.com/Maitham16/PARADOX/archive/refs/tags/starter.zip) includes the shell, styles and local Three.js bundle used in the film.

With Node.js, run these checks in the complete source directory.

```sh
node --test tests.cjs
node check.js 0
node check.js 49
node check.js 50
```

## Change an hour

Start on storm 17. Move the clock to hour 49 and choose Flip gate for 1 hour. The parent stays on the left. The new branch plays on the right. Move to hour 96. Choose Parent and try the same change at 50. Compare all lists the results at the end for every timeline in the current storm. Export CSV before changing storms to keep the data.

A flip changes the split during the selected hour. Every other manual choice is retained, even if you edit an earlier hour. Rain is fixed by the storm number. Use Check rewind to replay all branches from 0 to 96, back to 0 and forward again.

## Model

Beacon receives 62% of incoming water rounded up, or 28% rounded down when the gate is flipped. Harbor receives the rest. Each pump removes up to 7 units, or 2 on backup. If Beacon ends an hour at 44 or above, power drops for subsequent pumping. It returns after five consecutive hours below 44. One flooded home for one hour counts as one house hour. The outage count samples the power state at the end of each hour.

The model was built to demonstrate feedback and counterfactuals. It uses arbitrary units, discrete buckets and a fictional storm. Its display compresses water above 66. It is unsuitable for real flood or infrastructure decisions.

- time.js records before and after values for each changed field. A fork shares immutable earlier change lists and computes the remainder again.
- harbor.js draws both towns using one camera and shared geometry.
- studio.js handles the clock, comparison, branch archive and export.
- tests.cjs compares rewind results with independent forward steps.

MIT. See assets for the Three.js license.
