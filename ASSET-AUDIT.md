# Third-party asset and provenance audit — 2026-12-25

**Status: incomplete; release blocked.** This is a repository inspection, not legal certification.

| Asset | Evidence observed in repository | Result / required action |
| --- | --- | --- |
| `app/fonts/exo-2-*.woff2` | Four bundled WOFF2 fonts; `notices/Exo2.txt` contains SIL OFL 1.1 and Exo 2 project attribution. | OFL generally allows software bundling with notices; **verify exact font binary origin/version and any reserved font names** before distribution. |
| `app/fonts/golos-text-*.woff2` | Bundled WOFF2 fonts; `notices/GolosText.txt` contains SIL OFL 1.1 and Golos Text attribution. | Same provenance verification needed. |
| `app/symbols.inc` | Embedded SVG symbols; `notices/Lucide.txt` contains ISC and MIT/Feather notices. | Notices appear suitable for those libraries, but **verify each embedded symbol's provenance**, including any altered or custom symbols. |
| `native/vision.ico` | Binary ICO present and embedded by `native/vision.rc`. No verified author, generation process, or explicit license identified in inspected files. | **BLOCKER:** obtain creator/source and usage rights, or replace with demonstrably original artwork. |
| `WebView2Loader.dll` | `build.py` extracts loader from pinned Microsoft.Web.WebView2 1.0.3650.58 NuGet; package hash is checked; `notices/WebView2.txt` contains redistribution terms. | Pinning supports integrity; **confirm actual Microsoft SDK redistribution conditions and accompanying notices** for this version. Runtime is installed separately. |
| `app/catalog.js` | Contains `const catalog = []` and a no-third-party-profiles comment. CI checks it. | Catalog data excluded. Keep excluded until permission documented. |
| Project model/documentation | `docs/TECHNICAL.md` and `README.txt` reference an iyouxin.eu approach. | **Review whether implementation uses independently authored formulas or copied protected text/data**. Attribution alone does not grant redistribution rights. |
| Project code and custom license | Original contributions marked under `LICENSE`; significant AI assistance disclosed in README. | Rights granted only insofar as maintainer owns them. Custom terms not professionally reviewed; do not claim absolute liability immunity. |

## Additional release engineering checks

- New `build.py` packages `LICENSE` in both ZIPs and workflow verifies its presence along with notices.
- Previous Windows smoke test and hash verification were reported by maintainer; **new artifact still needs verification after packaging changes**.
- `README.txt` and `docs/TECHNICAL.md` include historical test/build claims and should be reviewed for accuracy before public release.
- License allows monetized video reviews but prohibits commercial software use and public redistribution of modified software; it is **source-available, not OSI open source**.
- Confirm all project graphics and code have sufficient provenance. A passing GitHub Actions job is not a license clearance.

## Release decision

**NO-GO** until ICO provenance, embedded icon and font provenance, WebView2 redistribution conditions, source attribution review, and documentation accuracy are resolved. Keep PR #1 Draft; do not merge or create a public GitHub Release.
