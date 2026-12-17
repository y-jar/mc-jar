# mc-jar

My hosted Minecraft data, with a browsable web frontend.

**Browse:** https://y-jar.github.io/mc-jar/

**Things I host**

- [Skins I make and skins I give](./skinbin/)
- [Resource packs](./resourcepacks/)
- [Shaders](./shaders/)
- [Modpacks](./modpacks/)

## The website

Static site served from the repo root via GitHub Pages:

- `index.html` + `assets/` — the page (styled after webjar)
- Skin previews are assembled live in the browser from each 64x64 skin
  texture using CSS 3D (no external libraries)
- The skin carousel is drag/scroll navigable

### Regenerating the index

After adding or removing files in any bin, regenerate the database:

```bash
python3 scripts/gen-index.py
```

This rewrites `assets/db.json`, which the page reads to render the
sections. Nothing else needs to change.

### Local preview

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# open http://127.0.0.1:8000
```