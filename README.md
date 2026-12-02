# Xu Hu · Academic website

This English academic website is ready to host on GitHub Pages. It is a static site: no dependencies, build command, or GitHub Actions workflow are needed.

## Preview and publish

1. To preview locally, open `index.html` in a browser. The profile, project list, and publication list are rendered by the site's local scripts.
2. Create a public GitHub repository named `nkuhuxu.github.io`, or use your existing repository by that name if you already have one.
3. Put the **contents** of this folder at the root of the `main` branch, including `.nojekyll` and `figures/`. Do not upload the upstream template checkout or the preview-only tooling.
4. Under **Settings → Pages**, select **Deploy from a branch**, then **main** and **/ (root)**. Once deployment succeeds, open `https://nkuhuxu.github.io/` in a new tab to check how it looks when you are not signed in.

[GitHub's official Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Update the site

| What | Where |
| --- | --- |
| Profile links, publications, projects, and funded research | `data.js` |
| Homepage biography | `index.html` |
| The portrait | `figures/portrait.jpg` |
| Color, typography, and responsive layout | `stylesheet.css` and `shared-styles.css` |

The home page lists papers in the order of `selectedPublicationDois`. Use `isSelected: true` to feature a project. Publications and CV share one bibliography, ordered by `publishedOnline` (YYYY-MM-DD, newest first); citations retain their volume and issue year. Each Paper link opens its DOI record. The CV page includes a downloadable English PDF at `files/Xu-Hu-CV.pdf`. The expanded PDF adds research interests, selected research experience, and honors. Use the local CV export script to rebuild it after changing the shared content.

The downloadable site folder contains the website, a web-optimized portrait, and the public English CV. It does not include private application materials or raw research data.

## Template

Adapted from [Arvid-pku/Academic-Homepage-Template](https://github.com/Arvid-pku/Academic-Homepage-Template) at commit `6840b2905a8e367868a0e2a48b86752aa52e7bf9`. The upstream template permits use for personal and academic homepages. Its typography, navigation, page layouts, paper lists, and light/dark styles are retained. The site's content is specific to Xu Hu.
