# Windows build review

The GitHub Actions workflow produces **review artifacts only**, not a public GitHub Release. It does not establish that the EXE is signed, malware-free, legally cleared, or reproducibly built.

On 2026-12-25, the maintainer confirmed the inner Windows ZIP hash matched the workflow SHA256.txt and reported successful manual Windows smoke testing. This does not replace independent security and rights checks.

Run `node test/model.cjs` and `node test/storage.cjs` for model and storage regression checks. Build with `python build.py dist webview2.nupkg` after obtaining the pinned Microsoft WebView2 NuGet SDK and Zig 0.14.1 (on PATH or set `ZIG` to the compiler path). The SDK package SHA-256 is checked in `build.py`.

**Publication remains blocked** pending full asset provenance review, final license packaging, and fresh build/hash validation. The preview intentionally excludes the 1,048-vehicle third-party catalog.
