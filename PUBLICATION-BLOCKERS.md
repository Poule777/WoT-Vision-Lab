# Publication gate — 2026-12-25

**Decision: HOLD public Release and merge.** The build is technically validated, but this is not yet a complete provenance clearance.

## Completed

- [x] Custom source-available noncommercial LICENSE added; it is not GPL or OSI open source.
- [x] Third-party 1,048-vehicle catalog excluded from public code.
- [x] Maintainer confirmed Windows EXE launch and functionality.
- [x] GitHub Actions passed on the latest reported commit `808c21a`.
- [x] Windows and source ZIP include LICENSE and four third-party notices.
- [x] CI now generates SHA-256 for **both** ZIPs and checks archive contents.
- [x] Microsoft documents shipping WebView2Loader.dll with native Windows apps; upstream Lucide/Feather, Exo 2, and Golos Text license families identified.
- [x] Asset audit included in source ZIP.

## Outstanding — actual release blockers

- [ ] Verify **exact bundled font files**, not only font family license: record source release/version, WOFF2 SHA-256 and whether altered/subsetted.
- [ ] Verify the 72 SVG symbol definitions against a documented Lucide/Feather upstream version, and identify any custom icons.
- [ ] Visually inspect the ChatGPT-generated ICO for third-party marks; record the source/generation provenance as far as possible.
- [ ] Check WebView2 NuGet license text for pinned version and confirm redistribution notices remain in both archives.
- [ ] Review project formulas, source comments and documentation for potentially copied protected text/code or proprietary data. In particular, the `killRange` timing estimate attributed to iyouxin is a heuristic; review its origin and claims.
- [ ] Obtain any needed legal review of custom restrictions and disclaimer; enforceability cannot be guaranteed.
- [ ] After provenance clearance, verify hashes of the **final** successful CI artifact against its two-entry SHA256.txt.
- [ ] Explicitly authorize merging PR #1 and creating a public GitHub Release.

## Workflow

1. Complete provenance audit and document exact upstream evidence in `ASSET-AUDIT.md`.
2. If a component cannot be cleared, replace it with a properly licensed alternative or remove it; rebuild.
3. Confirm final CI run, smoke test if code/assets changed, and check both archive hashes.
4. Only with maintainer approval, merge PR #1 and publish `v1.3.0-beta`.

**No public release or merge is authorized by a successful CI run alone.**
