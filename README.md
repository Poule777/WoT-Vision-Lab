# WoT Vision Lab — public beta review (manual-input preview)

Free, standalone, unofficial World of Tanks PC spotting and concealment simulator. English/Russian interface.

**This is a source/HTML review candidate, not a Windows executable release.** The third-party 1,048-vehicle catalog is intentionally excluded because redistribution rights have not been verified. Enter garage values manually.

## Run locally

Run `python pack.py out`, then open `out/WoTVisionLab.html` in a modern browser. No game client access or admin rights required.

## Test

Run `node test/model.cjs`. This covers independent core visibility calculations and confirms the catalog is empty. Browser UI smoke testing and Windows EXE rebuilding are still required before a public release.

## Limitations

This is an unofficial estimate, not an exact simulation of server-side checks. Crew bonuses, timing and finishing-shot windows are approximations.

## Provenance

Initiated, directed and maintained by Poule777 with substantial AI assistance for implementation, design, calculations and documentation. No affiliation with Wargaming. Third-party notices are in `notices/`.

## License status

`LICENSE-PROPOSAL.md` is **not** an adopted license. Redistribution rights for all bundled assets and code must be verified before public publication. Do not publish this review candidate as a licensed release.
