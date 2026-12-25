# Application icon provenance — replacement, 2026-12-25

## Current asset

- `native/vision.ico`: new original geometric icon created for Vision Lab during this AI-assisted development session, from the explicit drawing instructions in `native/generate_icon.py`.
- Design: lime field-of-view chevron and central sight point on a dark rounded tile. No existing icon, third-party picture, wordmark, font, downloaded artwork, or external design asset was used as input. The programmatic drawing source is the original record.
- Creation/export: ChatGPT authored the geometry and palette; Python 3.12.16 and Pillow 13.0.0 (zlib runtime 1.4) rendered and exported seven icon frames. Pillow is a development-only tool, not a bundled or runtime dependency.
- To regenerate: `python native/generate_icon.py` in an environment with Pillow. The script asserts the set of icon sizes and decodes each frame. Byte-identical exports can depend on library versions.
- Sizes verified locally: 16, 24, 32, 48, 64, 128, 256 px, all RGBA. ICO size: 31,075 bytes.
- SHA-256: `fe79ef2792dce84921ca6b66e872a1183ac4e665603f4724d56da7008fdefea8`.
- Windows resource wiring remains `101 ICON "vision.ico"` in `native/vision.rc`. A fresh Windows CI build and artifact verification are required.

## Historical asset (replaced)

The former ICO was reported by the maintainer as ChatGPT-generated, but no original generation record was located. Former SHA-256: `e653e4fbd8a58f2850ad86cf287c3d1e3af41d3479d9975a5494cf664c5b72f0`. It is no longer the asset intended for distribution; earlier ZIPs and Git history may still contain it.

## Decision

**Current icon creation record documented.** This is evidence of the actual drawing method and source, not a guarantee of copyright exclusivity, trademark clearance, or completed legal review. Owner design acceptance, branding review and final Windows artifact verification remain distinct steps.
