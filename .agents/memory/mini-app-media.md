---
name: Mini-app media
description: Keep generated picture assets lightweight in the Smart Kids Academy mini app
---

Resize generated imagery to its actual UI dimensions and compress it before importing into Smart Kids Academy. Prefer JPEG when transparency is not needed, especially for picture tiles used in mobile games.

**Why:** Generated square source images were about 1.3–1.5 MB each, while 640px compressed JPEG versions remained clear at tile size and were about 32–52 KB each.

**How to apply:** When adding generated art to this app, optimize the files before bundling and keep image-heavy features from inflating the mini-app download.
