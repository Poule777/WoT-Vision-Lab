# Windows build review

This workflow builds a **review artifact**, not a public GitHub Release. It does not prove the EXE is malware-free, signed, or functionally tested on Windows.

Run: GitHub repository → Actions → Windows build (review only) → Run workflow. Download the artifact when the job finishes. If it fails, inspect the failed step and fix before releasing.

Publication remains blocked pending final license selection, third-party redistribution checks, Windows runtime smoke testing and antivirus scanning. The manual-only preview intentionally has no vehicle catalog.

The pinned Microsoft WebView2 NuGet package is checked against the SHA-256 hardcoded in build.py. If Microsoft removes or changes the package, the job fails closed.
