# SHOTBYNATZ — Sports & Action Photography

A cinematic, fully interactive one-page site for **@shotbynatz** — sports photography &
graphics. Maroon & gold, film grain, kinetic type, custom cursor, filterable catalog with
lightbox, animated stats, a journal/blog, and a no-code **Studio** for adding photos from
Lightroom.

No build step. No dependencies. Just open it or drop it on any static host.

---

## Pages

| File | What it is |
|------|------------|
| `index.html` | The main site — hero, catalog, featured spotlights, journal, about, booking. |
| `blog.html` | The full Journal — long-form posts about your photography & graphics. |
| `studio.html` | Private tool to add/manage catalog photos from Lightroom exports (no code). |

---

## Run it locally

Because the gallery and journal load JSON files, use a tiny local server (opening the file
directly via `file://` blocks `fetch`, but there's a built-in fallback so it still looks fine):

```bash
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

---

## Adding your photos (two easy ways)

### A) The Studio (recommended — no code)
1. In **Lightroom**, export your edits as JPEGs (long edge ~2000px is great for web).
2. Open **`studio.html`** in your browser.
3. **Drag the JPEGs** into the drop box. Give each a **title**, **category**, and **tag**.
4. Click **Download catalog.json** and save it into **`assets/img/`** (replace the existing one).
5. Copy those **same image files** into **`assets/img/`** too (the names must match).
6. Commit & push. The gallery updates automatically.

> The JSON only stores filenames — the actual image files must live in `assets/img/`
> with the exact names shown in the Studio.

### B) By hand
Edit `assets/img/catalog.json`:
```json
{ "src": "assets/img/my-photo.jpg", "cat": "football", "title": "Kickoff", "tag": "Game Day", "h": 400 }
```
- `cat` is one of: `football`, `baseball`, `portrait`, `edit` (these power the filter buttons).
- `h` is the placeholder height (only used until the real image loads).
- Drop the matching `my-photo.jpg` into `assets/img/`.

**Until you add real photos**, every catalog entry shows a branded maroon/gold placeholder card,
so the site always looks complete — never broken.

---

## Writing journal / blog posts

Edit `assets/blog/posts.json`. Newest first. Each post:
```json
{
  "slug": "my-post",
  "title": "My Post Title",
  "date": "2026-06-05",
  "tag": "Photography",
  "excerpt": "Short teaser shown on the homepage.",
  "cover": "assets/img/some-photo.jpg",
  "body": ["First paragraph.", "Second paragraph.", "Third paragraph."]
}
```
The homepage shows the 3 newest as teasers; `blog.html` shows them all in full.

---

## Featured spotlights

The three big "spotlight" pieces on the homepage (GHOST / The Quiet Storm / "JIKKI") pull their
background images from `assets/img/ghost.jpg`, `assets/img/quiet-storm.jpg`, and
`assets/img/jikki.jpg` when those files exist — otherwise they show a styled gradient.

---

## Make it yours

- **Instagram / email:** search `instagram.com/shotbynatz` and the `mailto:` in `index.html`.
- **Stats numbers:** edit the `data-count` values in the `.stats` section of `index.html`.
- **Colors:** the palette lives in `:root` at the top of `assets/css/style.css`.

---

## Deploy (free)

Any static host works. Easiest:

- **GitHub Pages:** push, then Settings → Pages → deploy from your branch root.
- **Netlify / Vercel:** drag the folder in, or connect the repo. No build command needed.

---

Built to boost the brand. Go get those frames. 📸
