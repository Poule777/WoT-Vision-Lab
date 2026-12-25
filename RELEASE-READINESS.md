# Release-readiness review — WoT Vision Lab v1.3 beta

Date: 2026-12-25. Branch: `Poule777-patch-1`. This is a static repository review and recorded CI evidence, **not** a legal opinion, malware certification, gameplay validation, or authorization to publish.

## Verified gates

| Area | Result | Evidence |
| --- | --- | --- |
| Public data | PASS | `app/catalog.js` empty; model test checks absence of the 1,048-profile private catalog. |
| Windows build | PASS at tested commit | Run `51803154598` at `df6ac324` (SDK notice gate); run `51805869347` at `d3682e48` (import and planner tests); run `51809030414` at `82a388c` (replacement icon). These builds passed packaging; CodeRabbit later found the combined native-command step could mask model-test failure. Separate model tests were run locally. The storage and CI fixes require a new build. |
| WebView2 loader | PASS for tested bytes | NuGet package SHA-256 `911A472128C82AC8BAA0C486C23342CC9DD6E7DC50D754E676726642CA065C60`; x64 loader SHA-256 `8427B1FC58EC707813E5C0A51EB5D69397BB333250A7B891BE4D3B123F1E0F1C`. |
| WebView2 notices | PASS | `LICENSE.txt` byte match 1,487 bytes; `NOTICE.txt` SHA-256 `106423785C5B7EBA0A8E61D1837F2132E9C828E20AD530F565D981C1DF60DD90`, 3,894 bytes; archive test checks the NOTICE in both ZIPs. |
| Fonts | PASS for provenance | Four WOFF2 files byte-matched pinned Fontsource commit `8de190c83953576306c164bbc6d797539ec11aed`; SIL OFL notices included (see `ASSET-AUDIT.md`). |
| SVG | **PASS: 70/70** | 52 exact matches at pinned Lucide commit `d12716834ef2abe45c351e72f023ab69b6738fe2`; 18 more exact matches at linked historical commits. Strict child-markup comparison with whitespace-only normalization; no geometry changes. ISC / Feather MIT notices retained. |

## Model and code review

- `app/model.js` defines `range(view,camo,bush,cvs,moving)` using a 50 m lower bound and 445 m upper spotting bound, foliage cap 80%, and CVS modifiers. The model's reference tests cover example matrices, caps, boundaries and foliage cases; these are **regression tests**, not an independent authoritative validation against game-server mechanics.
- `killRange(velocity) = max(0, velocity/6 - 5)` is explicitly described in source and UI as an **empirical iyouxin estimate**, not a verified timing rule. `finisher()` does not change ordinary spotting calculations based on that estimate.
- Source review located the iyouxin, Wargaming, spotter.gg and tanks.gg references in technical documentation and UI. No private tank-profile catalog is bundled. **No exhaustive external text/code similarity review was performed**; provenance of formula derivation and any copied expression remains open.
- JSON import validates entries with size/count limits and reconstructed state; native WebView2 host disables web messages and host objects. Multiple HTML templates use `innerHTML`; a complete taint-flow review and malicious-input browser regression remain open. Static findings do **not** prove the absence of vulnerabilities.
- App is explicitly unofficial and unaffiliated with Wargaming. The custom source-available noncommercial license is **not** OSI open source. Its enforceability and rights scope have not been independently reviewed by counsel.

## Outstanding release gates

1. **ICO provenance:** the old undocumented icon has been replaced by a new original, source-defined geometric icon; see `docs/ICON-PROVENANCE.md` for its drawing source, export method and hash. Run `51809030414` and artifact `17857359612` passed for the icon-bearing candidate. Owner confirmed launch; explicit visual acceptance and branding/trademark review remain open. The later storage/packaging changes need fresh CI.
2. **Model and documentation rights:** compare the implementation/explanatory text against primary sources for any protected expression, and confirm empirical assumptions and limitations are prominently disclosed. Do not imply the formula is official.
3. **Security:** test hostile JSON input, all dynamic HTML sinks, CSP in built HTML, and native app on clean Windows. Existing tests do not cover these exhaustively.
4. **Legal review:** custom license, rights to AI-assisted original contributions, and non-affiliation/branding; counsel if desired.
5. **Final artifact verification:** independently download the latest review artifact and inspect nested ZIPs and hashes; re-run CI after any code/assets/build changes.
6. **Explicit owner authorization:** do not merge PR #1 or create a public Release without a separate affirmative instruction.

## Release decision

**HOLD**, despite the now-complete SVG source attribution and passing technical CI. The remaining gates are **not** equivalent to known infringements or vulnerabilities; they are unverified claims that should not be silently marked PASS.

For a low-risk review candidate, keep PR #1 Draft and continue distributing only through controlled GitHub Actions review artifacts until the outstanding issues are resolved.


## Focused JSON import / native-host security review — 2026-12-25

Read the complete `validateEntry`, import, storage and library-rendering section of `app/ui.js` and the WebView2 bootstrap in `native/main.c`.

**Confirmed controls:** imported JSON file size is limited to 2,000,000 bytes; format requires `version===1` and 1–300 entries; each scenario requires exactly two tanks, at most eight bushes, bounded numeric fields, whitelisted vehicle types/gear values, and bounded strings. `validateEntry` reconstructs the stored scenario using explicit keys rather than retaining arbitrary top-level object properties. The library table escapes imported title and vehicle names with `h(...)` before injecting HTML. Native WebView2 explicitly disables web messages and host objects. No native shell command or game-client integration was found in reviewed code.

**Specific robustness issues / limits:** (1) importing up to 300 valid entries into a library that already contains entries can exceed the 300-entry intended cap: `storeEntries([...valid,...entries])` rejects the merged collection and reports a generic import failure; this is an availability/usability behavior, not an established code-execution issue. (2) **CORRECTION to initial hypothesis:** the planner scans through 565 m while ordinary spotting range is capped at 445 m; therefore a non-blocked scenario has a safe candidate at 446 m or later, even at maximum enemy view. A blocked scenario returns `recommended:null` but is explicitly handled by `shotDialog()` before dereference. The alleged `null m` bug was **not reproducible from the model's reachable states**. Added a boundary regression test for both cases. No unnecessary UI fallback was introduced. (3) These static checks do not cover all `innerHTML` sinks or runtime CSP behavior, and do not establish that malformed JSON is safe under every possible browser/runtime condition.

**Disposition:** security gate stays OPEN for browser-based hostile-input and CSP testing. The JSON collection-cap case now produces a specific localized message before attempting to store; a planner boundary regression test was added. These changes are pending fresh CI verification. The earlier alleged planner null-state defect is withdrawn.


## Independent downloaded CI artifact verification — PASS (2026-12-25)

Independently downloaded **GitHub Actions run [51805869347](https://github.com/Poule777/WoT-Vision-Lab/actions/runs/51805869347)**, job `160159415221` (completed **success**), artifact ID `17856182629`, and examined its actual bytes outside the CI runner. This is the artifact created for the code changes to the import-cap message and planner regression test.

| Downloaded artifact | Size | Independently computed SHA-256 |
| --- | ---: | --- |
| `WoT-Vision-Lab-Windows-review.zip` (outer Actions artifact) | 566,417 bytes | `23640da2de010ad27dca68fdc114c1e380067e861d374bf1914d7f83239c8eb6` |
| `WoTVisionLab-1.3-win64.zip` | 312,470 bytes | `8a92af31d2d3ded07a3ed4239f34e521a8af96355fa92b33f54d986e0434d48e` |
| `WoTVisionLab-1.3-source.zip` | 257,367 bytes | `34443aba23b057dbbc8d04b607bbd6942e2173d28cecf5bbcd86a13c12f61af0` |

The nested ZIP SHA-256 digests **both exactly match** the artifact's `SHA256.txt`; Python `zipfile.testzip()` returned no CRC errors for either ZIP. Windows archive has 10 entries, including EXE, WebView2 loader, standalone HTML, README, LICENSE, and five required notice files. Source archive has 39 entries including `app/catalog.js` with `const catalog = []`. Standalone built HTML (338,290 bytes) likewise includes an empty catalog declaration. Both `WoTVisionLab.exe` and `WebView2Loader.dll` have valid `MZ` and `PE\\0\\0` headers and x64 machine ID `0x8664`. The Windows CI logs independently report passing model tests, license/notice checks, and archive verification.

**Disposition:** the **final artifact integrity / packaging verification gate is CLOSED** for this exact run and these exact bytes. This does not constitute executing the EXE on a clean Windows host, antivirus scanning, runtime hostile-JSON testing, or legal/trademark clearance. Public Release and PR merge remain on HOLD pending those separate decisions and explicit owner authorization.


## Browser execution attempt and CSP review — 2026-12-25

An additional local test used the **actual downloaded Windows ZIP** and its `WoTVisionLab.html`. Headless Chromium was available, but this execution environment rejected navigation to both `file://` and a local HTTP server with `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Therefore **no browser-runtime security test was completed**; do not describe the browser gate as passed. Separately, the exact downloaded source's `node test/model.cjs` completed successfully (manual-input model, boundaries and shot planner). Static inspection confirms the HTML CSP is `default-src 'none'; img-src data:; font-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'`. It denies network connections but intentionally permits inline script and style, so CSP alone is **not** a sufficient defense against an HTML injection reaching an unsafe DOM sink. Imported library titles and vehicle names are escaped with `h()` in the library renderer; a complete taint analysis of every dynamic HTML sink remains open.

**Remaining actionable gate:** perform a real browser import of a hostile but schema-valid title/name payload, verify it renders literally with no execution and no console errors, verify malformed JSON/over-limit cases, and test CSP network blocking in a normal Chrome/Edge/WebView2 environment. The local Chromium sandbox policy prevents making a stronger claim here.


## User-executed hostile JSON smoke tests — 2026-12-25

The owner supplied two screenshots from a Chromium-based browser opening `WoTVisionLab.html` locally. Screenshot 1 shows a saved scenario with the literal text `<img src=x onerror="document.body.dataset.wotXss=1">` and `<svg onload="document.body.dataset.wotXss=2">` visibly displayed as text in the library (not interpreted as HTML elements). It also shows the localized toast `Не удалось прочитать сборки. Нужен JSON из Vision Lab 1.x до 2 МБ.`, consistent with rejection of a malformed or out-of-range import. Screenshot 2 shows the imported strings in the tank selectors as text, with the spotting calculator still rendering and functioning. **Visual smoke test: PASS for literal rendering and rejection message.**

**Limitations:** screenshots do not expose DevTools DOM, `document.body.dataset.wotXss`, CSP violation logs, or network requests; therefore they do not prove the malicious handlers were never executed. They also do not independently identify the exact contents of the rejected file. Browser security gate remains **PARTIAL**, not fully closed. A targeted DOM/console verification is the next step. Do not conflate a browser's ordinary display of markup as text with proof of non-execution.


## Owner DevTools XSS sentinel check — 2026-12-25

Following the hostile-title import screenshots, the owner executed `document.body.dataset.wotXss` in the same browser page's DevTools Console and reported **`undefined`**. The test payloads attempted to assign `document.body.dataset.wotXss=1` via an `img onerror` handler and `=2` via an `svg onload` handler. The result is consistent with neither test handler executing. Together with the screenshots showing literal escaped markup in library and selectors, this **passes the specific owner-executed XSS sentinel smoke test**. This is user-reported console evidence, not an independently captured browser trace, and is not a comprehensive XSS audit. Other HTML sinks, CSP behavior, and Windows WebView2 runtime remain untested.


## New application icon — 2026-12-25

Local ICO frame decoding passed for the seven intended sizes. GitHub Actions run [51809030414](https://github.com/Poule777/WoT-Vision-Lab/actions/runs/51809030414) at `82a388c` completed successfully. Downloaded artifact [17857359612](https://github.com/Poule777/WoT-Vision-Lab/actions/runs/51809030414/artifacts/17857359612) independently passed SHA-256, CRC, paths, notices, empty catalog and x64 PE checks. Outer SHA-256 `2b2755d87a7113d917b3e947d32d676c90947a380cf1824b6ecf534f758136bf`; Windows ZIP `246717d57206899e17ce9e37e2b8be0f6f801c508db7742a1515ccc1d7507237`; source ZIP `73b28e5bd40a5890e43447a41be44e7f8e060d767f91d828f35d046442a36597`. Source ICO matched the generated bytes and all seven ICO frames were present in the EXE. Owner confirmed normal launch. This is historical evidence for that commit only; visual acceptance, clean-machine runtime testing, legal clearance and owner approval remain separate.

## CodeRabbit follow-up — 2026-12-25

[Full review of 82a388c](https://github.com/Poule777/WoT-Vision-Lab/pull/1#pullrequestreview-6508961566) identified a model-test exit masking flaw, two storage integrity risks, seven minor inline issues, and one unverified legacy-export compatibility concern. Tests now have separate workflow steps. `app/storage.js` validates the initial snapshot, keeps unreadable original data recoverable, and coordinates cooperating writers via an exclusive Web Lock and raw snapshot comparison. On conflict, load/write failure, or unavailable locking, changes are session-only with explicit export instructions. This is not protection against older clients that ignore the lock; close older versions. Actual legacy exports and the native file-URL WebView2 lock behavior still require testing; no missing shell velocity is fabricated. `node test/storage.cjs` and `node test/model.cjs` passed locally; fresh Windows CI, artifact inspection and owner smoke testing are pending.

The iyouxin public [mechanics page](https://iyouxin.eu/info) confirms the referenced spotting-range and empirical finishing-shot calculations, not the separate 0.43 crew coefficient or server timing. [Wargaming Player Content Policy](https://legal.wargaming.net/en/user-documents/content-policies/player-content-policy/view) and [prohibited mods](https://worldoftanks.eu/en/content/guide/fair-play/prohibited-mods/) were reviewed; in particular non-affiliation, commercial limits and AI/IP conditions require separate assessment. No claim of Wargaming permission or legal clearance is made.
