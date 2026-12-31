# Deep cortex

**Jagadrupa Sahoo** · Computational neuroscience

[Open the interactive website](https://jasa2764.github.io/deep-cortex/) · [Receptor atlas](https://jasa2764.github.io/deep-cortex/#receptors) · [Gene lookup](https://jasa2764.github.io/deep-cortex/#atlas)

## Research findings

*Exploratory reanalysis of public datasets by Jagadrupa Sahoo. These results have not been peer reviewed.*

**What looked like preservation.** In SEA-AD temporal cortex, layer 6b neurons made up a larger share of sampled excitatory neurons at higher Alzheimer’s pathology. When I excluded superficial neurons from the comparison, that apparent increase weakened. Relative abundance alone could not tell me whether deep neurons survived.

**What changed in deep neurons.** In an independent frontal cortex cohort (Mathys), I found lower expression of *NPTX2*, *PDE10A* and the orexin receptor gene *HCRTR2* in layer 6b neurons from donors with Alzheimer’s pathology. *NPTX2* and *PDE10A* were also lower in other excitatory populations.

**What RNA could predict.** In a separate mouse Patch-seq analysis, adding *Grm4* expression modestly improved prediction of the current needed to trigger a spike in held-out mice. That advantage disappeared when I accounted for finer neuronal subtypes. Whether Alzheimer’s disease changes how deep neurons respond to stimulation remains open.

[Study overview](https://jasa2764.github.io/deep-cortex/#findings) · [SEA-AD multiregional study](https://www.biorxiv.org/content/10.64898/2026.07.01.734821v1) · [Mathys cohort](https://cells.ucsc.edu/rosmap-ad-aging-brain/ad-aging-brain/)

[![Interactive three-dimensional brain with regional markers](images/home.png)](https://jasa2764.github.io/deep-cortex/#brain)

## Compare neuronal receptors

[![Receptor RNA in two neuronal clusters alongside the cortical cluster map](images/atlas.png)](https://jasa2764.github.io/deep-cortex/#receptors)

The [receptor atlas](https://jasa2764.github.io/deep-cortex/#receptors) covers **121 receptor and subunit genes in 14 families, 475 neuronal clusters and 11 regions**.

1. Choose two neuronal groups in the cerebral cortex. The bar chart ranks genes by RNA abundance in group A. Swap the groups to change the ranking.
2. Select a receptor to see its expression across nearby tiles. Each tile represents a cluster in the dataset. The grid is ordered by cluster ID and has no spatial meaning.
3. Select a tile to change group A, or change the region. Download a CSV for all 121 genes in the selected region.

The [gene lookup](https://jasa2764.github.io/deep-cortex/#atlas) provides a separate view of 19,574 gene symbols across 34 broad neuronal groups. These group definitions differ from the regional clusters.

## Explore the research questions

| Interactive view | Try this |
| --- | --- |
| [3D anatomy](https://jasa2764.github.io/deep-cortex/#brain) | Rotate the brain and locate the middle temporal gyrus. Markers are approximate. |
| [Vulnerability](https://jasa2764.github.io/deep-cortex/#vulnerability) | Remove 50% of superficial and 10% of deep cells. Deep cells become a larger fraction even as their number falls. |
| [Layers and circuits](https://jasa2764.github.io/deep-cortex/#layers) | Compare the destinations of six deep cortical populations and explore a question about local inhibition. |

The simulation uses illustrative counts. The reference atlas does not assign clusters to cortical layers or compare AD and control donors. RNA abundance cannot establish receptor function or synaptic strength. The interactive reference data are separate from the analyses summarised above. Individual records, unpublished numerical estimates and manuscript files remain private.

## Sources

- [Human Protein Atlas, single nuclei brain](https://www.proteinatlas.org/humanproteome/single+cell/single+nuclei+brain/data), based on Siletti et al. (2023), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The builders filter and reformat normalised counts per million (nCPM). Regional clusters must be neuronal and included in the source aggregation. The broad lookup retains the first Ensembl entry per symbol.
- [ICBM 152 nonlinear 2009a template](https://www.bic.mni.mcgill.ca/ServicesAtlases/ICBM152NLin2009) via Nilearn. The anatomical surface was reconstructed from tissue probability maps. Copyright (C) 1993–2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. The template is provided as is without warranty.
- [Gabitto et al., human AD atlas](https://www.nature.com/articles/s41593-024-01774-5) · [BICCN motor cortex atlas](https://www.nature.com/articles/s41586-021-03950-0) · [Papanikolaou et al., deep cortical inhibition](https://doi.org/10.1016/j.neuron.2025.04.010).

## Run and reproduce

Open `index.html` in a modern browser. The checked-in public reference files work offline. GitHub Pages serves the same files from the root of the main branch.

| Files | Contents |
| --- | --- |
| `index.html`, `site.css`, `site.js`, `explorer.js` | Website, anatomical viewer, simulation and receptor controls |
| `atlas.js`, `brain.js`, `receptors.js` | Generated public reference data |
| `scripts/` | Download checks, template reconstruction and data preparation |
| `tests/browser.cjs` | End-to-end desktop and mobile browser checks |
| `images/`, `brain.png` | README screenshots and static fallback |

To rebuild with Python, use a virtual environment. HPA downloads are cached outside this repository. The build stops if a source checksum differs from the tested release.

```sh
python -m pip install -r requirements.txt
python scripts/reference.py
python scripts/receptors.py
```

To test with Node.js and Playwright, run the following from the repository root.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
node tests/browser.cjs https://jasa2764.github.io/deep-cortex/
```

Set `CHROME` to an installed Chrome executable to use it instead. Set `CAPTURE=1` during a local test to refresh the screenshots.

AI tools assisted with coding, visualisation and editing.
