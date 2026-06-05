# Visual Paradigm Redraw and Import Checklist

Use the images in `reference/` only as redraw references. Do not paste those PNG files into the Midterm Report.

## Redraw in VP Online

1. Open Visual Paradigm Online and create a new `Data Flow Diagram` page.
2. Redraw the Context, Level 0, and Level 1 diagrams from:
   - `reference/easystudy-dfd-context-reference.png`
   - `reference/easystudy-dfd-level0-reference.png`
   - `reference/easystudy-dfd-level1-handover-reference.png`
3. Use VP Data Flow Diagram process, external entity, data store, and data flow shapes.
4. Export each finished VP page as PNG.
5. If VP Online offers a project/source download, save it too. Put it into this repo through the import command below.

## Import after VP export

To inspect recent VP-related downloads before importing:

```bash
python3 scripts/import-vp-exports.py --discover-downloads
```

Example command after downloading the final VP PNG files:

```bash
python3 scripts/import-vp-exports.py \
  --context ~/Downloads/easystudy-dfd-context-vp.png \
  --level0 ~/Downloads/easystudy-dfd-level0-vp.png \
  --level1 ~/Downloads/easystudy-dfd-level1-handover-vp.png \
  --vp-file ~/Downloads/EasyStudy-DFD.vpp \
  --regenerate-report
```

The script copies PNGs to the required `exports/*-vp-dataflow.png` names, saves VP project/source files under `project-files/`, regenerates the Midterm Report, and runs `scripts/verify-vp-report-assets.py`.
