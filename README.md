# WoT Vision Lab — v1.3 beta review

Unofficial, free Windows spotting/concealment calculator for World of Tanks PC, with English and Russian UI. **The repository is still a review candidate; no public release has been approved.**

## Running and testing
Windows review builds are produced by the GitHub Actions workflow. Download the review artifact, extract its inner Windows ZIP, then run `WoTVisionLab.exe` from the extracted folder. It uses Microsoft WebView2 Runtime. Alternatively, run `python pack.py out` and open `out/WoTVisionLab.html` in a browser.

Run `node test/model.cjs` for model tests. On December 25, 2026, the maintainer reported successful Windows launch and manual tests of calculations, manual input, language switching, and UI controls. The review artifact's inner ZIP SHA-256 matched the workflow-generated checksum. This is not a security certification or a claim of reproducible builds.

## Data and limitations
The third-party 1,048-vehicle catalog was intentionally excluded because redistribution permission is unverified. Enter vehicle statistics manually. This is an estimate, not a precise simulation of server-side spotting checks. Crew effects, timing, and certain mechanics may be approximations.

## License
Original contributions are offered under [WoT Vision Lab Source-Available Noncommercial License 1.0](LICENSE). This is **not an open-source license**: commercial use and public distribution of modified versions are restricted. Free, unmodified redistribution with notices and video/streaming/review coverage (including monetized video) are permitted as described in the license. Third-party components have separate licenses in `notices/`. The project remains under pre-release rights review.

## Provenance and affiliation
Initiated, directed and maintained by Poule777 with substantial AI assistance for code, interface, calculations, and documentation. No claim of exclusive rights in uncopyrightable AI-generated material. Unofficial project; not affiliated with or endorsed by Wargaming.
