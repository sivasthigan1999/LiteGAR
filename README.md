# LiteGAR project page

Project page for **LiteGAR: Input-Adaptive Fusion for Single-Stage Relational Reasoning in Group Activity Recognition**.

Plain HTML, CSS and JavaScript. There is no build step and no dependencies to install.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly also works. Fonts and equation rendering load from a CDN, so you need to be online.

## Publish on GitHub Pages

1. Create a repository (for example `LiteGAR`) and push this folder to its `main` branch.
2. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
3. The page appears at `https://<username>.github.io/LiteGAR/` after a minute or two.

`.nojekyll` is included so GitHub serves the files as they are.

## Things to fill in

All of these are in `index.html` and marked with an HTML comment.

| What | Where |
| --- | --- |
| Venue | The eyebrow line above the title in the hero. It currently reads "Group Activity Recognition". |
| Code link | The **Code** button in the hero. Set its `href`, then remove `is-soon`, `aria-disabled` and the `<em>soon</em>` tag. |
| Paper link | The **Paper** buttons point at `assets/paper/LiteGAR.pdf`. Swap in an arXiv or proceedings URL if you prefer. |
| Author links | Wrap a name in `<a href="...">` inside the `authors` list. |
| BibTeX | The citation block uses `@misc` with the year only. Update the entry type, `booktitle` and `year` once the venue details are final. |
| Social preview | Change the `og:image` path to the absolute URL of `assets/img/og-image.jpg` once the site is live. |

## Layout

```
index.html              page content
assets/css/style.css    styles
assets/js/main.js       charts, interactive diagrams, and the numbers from Tables 1-4
assets/img/             paper figures, video poster, favicon
assets/video/           explainer video
assets/paper/           paper PDF
```

The interactive charts and tables are drawn from the data at the top of `assets/js/main.js`. If a number changes in the paper, change it there.
