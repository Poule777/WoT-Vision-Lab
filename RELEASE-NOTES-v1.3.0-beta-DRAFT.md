# WoT Vision Lab v1.3.0-beta — Release Candidate (DRAFT)

**NOT PUBLISHED — owner approval required.** These are proposed release notes, not a published release or security certification.

WoT Vision Lab is a free, unofficial, bilingual (Russian/English) Windows calculator for exploring spotting and concealment scenarios in **World of Tanks PC**. It is not affiliated with or endorsed by Wargaming.

## Features

- Manual entry of vehicle view range, camouflage, firing and movement statistics.
- Two-way spotting estimates with foliage, cover, movement and equipment modifiers.
- Shot-distance planner, spotting-timer training simulation, comparison views and scenario library.
- JSON export/import of saved scenarios, with size, count and value validation; stale or unreadable collections are protected from overwrites by cooperating updated instances. If safe persistence is unavailable, export session data before closing.
- Portable Windows x64 EXE based on Microsoft WebView2, plus standalone HTML in the Windows archive.

## Important limitations

- **No vehicle database is bundled.** The separate third-party 1,048-vehicle catalog was intentionally excluded; enter values manually.
- This is an educational approximation, not a game client modification, authoritative server-side simulator, or guarantee of in-battle outcomes. The finishing-shot / iyouxin timing estimate is empirical.
- Windows requires Microsoft Edge WebView2 Runtime. Extract the full ZIP before launching the EXE.
- No network connection to the game or game client is required.

## License and provenance

Source is available under the custom **WoT Vision Lab Source-Available Noncommercial License 1.0**; it is **not** OSI-approved open source. Free unmodified redistribution with notices is allowed; public redistribution of modified versions and commercial use of the covered original software are restricted. Third-party fonts, icons and WebView2 components retain their separate licenses. Project directed and maintained by Poule777 with substantial AI assistance; no claim of exclusive copyright in uncopyrightable AI-generated material.

## Previous candidate verification (before icon and storage changes)

The hashes below are historical and **must not** be used for the new storage-fix candidate. The icon-bearing commit `82a388c` also passed CI and independent artifact checks (run `51809030414`). Fresh CI, artifact inspection and updated release hashes are required.

GitHub Actions run [51805869347](https://github.com/Poule777/WoT-Vision-Lab/actions/runs/51805869347) completed successfully. Its downloaded artifact [17856182629](https://github.com/Poule777/WoT-Vision-Lab/actions/runs/51805869347/artifacts/17856182629) was independently checked for ZIP CRC, SHA-256, notices, empty vehicle catalog and Windows x64 PE headers.

| File | SHA-256 |
| --- | --- |
| `WoTVisionLab-1.3-win64.zip` | `8a92af31d2d3ded07a3ed4239f34e521a8af96355fa92b33f54d986e0434d48e` |
| `WoTVisionLab-1.3-source.zip` | `34443aba23b057dbbc8d04b607bbd6942e2173d28cecf5bbcd86a13c12f61af0` |

The owner tested a hostile JSON import in a Chromium browser: injected HTML appeared as literal text, an invalid import was rejected, and the test sentinel `document.body.dataset.wotXss` returned `undefined`. This verifies **only that specific XSS test**, not all possible vulnerabilities.

## Outstanding before public release

1. The previous ICO was replaced with a source-defined original geometric icon (`docs/ICON-PROVENANCE.md`). Confirm the new design, assess potential branding conflicts, and verify the fresh Windows build and both release ZIPs.
2. Finish rights review for model derivation, documentation, AI-assisted contributions and custom license. Seek qualified legal review where necessary.
3. Complete desired native WebView2 clean-machine and broader security checks.
4. Obtain explicit owner authorization to merge PR #1 and publish a public GitHub Release.

**Do not publish this draft or mark the candidate approved until the outstanding decisions are resolved.**
