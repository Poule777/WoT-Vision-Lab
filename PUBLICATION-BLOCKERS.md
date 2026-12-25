# Publication gate — 2026-12-25

**Decision: HOLD public Release and merge.** Earlier Windows build and downloaded ZIP integrity, 70/70 SVG provenance and the owner-run targeted XSS smoke test were validated; storage and packaging fixes require fresh CI verification; formula/text rights, comprehensive security coverage, branding/legal review and final approval remain outstanding. See `RELEASE-READINESS.md`.

## Completed

- [x] Custom source-available noncommercial LICENSE added; it is not GPL or OSI open source.
- [x] Third-party 1,048-vehicle catalog excluded from public code.
- [x] Maintainer confirmed Windows EXE launch and functionality.
- [x] GitHub Actions #20 passed on commit `c29e02f8154a43ed2dcfada308b0624f1e734928` (2026-12-25), including automated release ZIP SHA-256, ZIP CRC, path safety, notice, catalog and x64 PE-header checks.
- [x] Earlier CI #20 Windows and source ZIP included LICENSE and the then-existing four third-party notices; a new WebView2 third-party notice has since been added and needs a fresh CI archive check.
- [x] CI now generates SHA-256 for **both** ZIPs and checks archive contents.
- [x] Microsoft documents shipping WebView2Loader.dll with native Windows apps; upstream Lucide/Feather, Exo 2, and Golos Text license families identified.
- [x] Asset audit included in source ZIP.

## Outstanding — actual release blockers

- [x] **Exact bundled fonts verified:** all four WOFF2 files have byte-for-byte matching Git blob SHA-1 and sizes against pinned Fontsource `fontsource/font-files` revision `8de190c83953576306c164bbc6d797539ec11aed`; SIL OFL 1.1 notices included. See `ASSET-AUDIT.md`.
- [x] **SVG provenance PASS: all 70/70 symbols matched exact normalized SVG child markup** to pinned or historical Lucide commits, with commit-by-commit links for the 18 historical exceptions in `ASSET-AUDIT.md`. Existing ISC/Feather MIT notices retained; no UI geometry changed.
- [x] Visually inspect the reported ChatGPT-generated ICO: no obvious Wargaming wordmark was seen; 7 icon sizes parsed. This is **not** trademark clearance.
- [x] Replace the undocumented old ICO with an original, source-defined geometric icon and record its creation/export method and SHA-256 in `docs/ICON-PROVENANCE.md`. Seven frames decoded locally. This closes the missing creation-record issue for the new asset, not trademark clearance.
- [x] Icon-bearing candidate `82a388c` passed CI run `51809030414` and independent verification of artifact `17857359612`; owner confirmed normal launch. New code requires new artifact checks; visual acceptance remains open.
- [x] **WebView2 binary provenance:** maintainer independently downloaded official Microsoft.Web.WebView2 1.0.3650.58 from NuGet; package SHA-256 `911A472128C82AC8BAA0C486C23342CC9DD6E7DC50D754E676726642CA065C60` matched the build pin, and extracted `build/native/x64/WebView2Loader.dll` SHA-256 `8427B1FC58EC707813E5C0A51EB5D69397BB333250A7B891BE4D3B123F1E0F1C` matched the clean CI DLL exactly (maintainer PowerShell output, 2026-12-25).
- [x] Inspect pinned NuGet SDK license metadata and license body: maintainer verified hash-pinned 1.0.3650.58 package contains `LICENSE.txt` (1487 bytes), `NOTICE.txt` (3894 bytes), and `.nuspec` with `<license type="file">LICENSE.txt</license>`. The original `LICENSE.txt` and `notices/WebView2.txt` were compared byte-for-byte by the maintainer: **PASS** (1487 bytes each).
- [x] Add `notices/WebView2-ThirdParty.txt` containing the supplied NuGet NOTICE text, including ANTLR and StringTemplate notices; `build.py` already bundles `notices/*.txt` in Windows and source archives.
- [x] Compare `notices/WebView2-ThirdParty.txt` byte-for-byte against original NuGet `NOTICE.txt`: **PASS**, 3894 bytes, SHA-256 `106423785C5B7EBA0A8E61D1837F2132E9C828E20AD530F565D981C1DF60DD90` on both sides, verified by maintainer PowerShell using immutable GitHub commit `5b9932bac1878a96d3c862a8fdb335ba2afd56d2` (2026-12-25).
- [x] **Fresh CI Windows/source ZIP notice gate PASS:** GitHub Actions run `51803154598` on commit `df6ac324336fe309db8c332ffb9192d542064148` completed successfully (2026-12-25), artifact `17854847726`. Updated `test/archive.py` requires `WebView2-ThirdParty.txt` in **both** archives and verifies its SHA-256 matches the original NuGet `NOTICE.txt`; Git checkout preserves LF via `.gitattributes`. CI log confirms `python test/archive.py dist` PASS. Artifact itself has not been independently downloaded and re-examined.
- [ ] **Formula/text review PARTIAL:** audited `app/model.js`, relevant `app/tools.js` UI text, `docs/TECHNICAL.md`, and references. `killRange(v)=max(0,v/6-5)` is consistently marked as an empirical iyouxin estimate and not used in ordinary spotting checks; the private catalog is excluded. The public iyouxin mechanics page confirms the spotting/finishing-shot formulas; 0.43 crew coefficient origin, external code/text similarity and legal assessment remain pending. See `RELEASE-READINESS.md`.
- [ ] Obtain any needed legal review of custom restrictions and disclaimer; enforceability cannot be guaranteed.
- [x] CI #20 automatically verifies the generated archives against the two-entry SHA256.txt.
- [x] **Earlier code-bearing CI and downloaded artifact verified:** run `51805869347`, job `160159415221`, completed successfully; artifact `17856182629` was independently downloaded, SHA-256 checked against its own manifest, ZIP CRC and paths inspected, x64 PE headers verified and private catalog absence confirmed. Exact inner archive hashes are in `RELEASE-READINESS.md`. Later commits replaced the icon and changed storage/packaging; earlier hashes are historical.
- [x] **Targeted browser hostile-JSON smoke test:** owner screenshots show injected `img onerror` and `svg onload` strings rendered literally, invalid JSON rejected, and calculator functioning; owner reports `document.body.dataset.wotXss === undefined` in DevTools on the same page. This passes the specific sentinel scenario, **not** comprehensive XSS, CSP, or native WebView2 security testing.
- [ ] Complete remaining dynamic-HTML sink/CSP checks and clean Windows WebView2 runtime testing, if required for public release.
- [ ] Verify fresh CI and downloaded artifact after CodeRabbit fixes; owner smoke-test persistent storage and two-window conflicts with a disposable library. Actual legacy exports remain unverified.
- [ ] Explicitly authorize merging PR #1 and creating a public GitHub Release.

## Workflow

1. Complete provenance audit and document exact upstream evidence in `ASSET-AUDIT.md`.
2. If a component cannot be cleared, replace it with a properly licensed alternative or remove it; rebuild.
3. Confirm final CI run, smoke test if code/assets changed, and check both archive hashes.
4. Only with maintainer approval, merge PR #1 and publish `v1.3.0-beta`.

**No public release or merge is authorized by a successful CI run alone.**
