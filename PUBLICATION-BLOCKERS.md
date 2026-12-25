# Release blockers (updated 2026-12-25)

- [x] Maintainer selected custom source-available noncommercial terms; draft LICENSE added to the review branch. Legal enforceability and contributor rights have not been professionally verified.
- [x] Review workflow built a Windows EXE and generated a SHA-256 checksum matching the inner artifact ZIP.
- [x] Maintainer reports Windows app launch and manual smoke tests (calculations, manual input, languages, UI).
- [x] Removed third-party 1,048-vehicle catalog from the public preview.
- [ ] Verify the actual origin, redistribution rights, and notices of every bundled asset, including vision.ico, embedded SVG/icon assets, font binaries and WebView2Loader.dll. Text notice files alone are not proof of provenance.
- [ ] Review the complete source and build inputs for additional third-party material and licenses.
- [ ] Include the final LICENSE and required third-party notices in both Windows and source ZIPs; rebuild and check hashes after any packaging change.
- [ ] Review the custom license with qualified counsel if legally reliable restrictions and liability protection are required.
- [ ] Confirm final candidate and release notes before merging PR or publishing a GitHub Release.

Do not merge or publish a release until remaining blockers are resolved. No third-party vehicle dataset may be restored without permission.
