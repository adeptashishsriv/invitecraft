# Architecture

## The main idea

One JSON document describes a card. The editor changes it, and every output is drawn from it.

```
template JSON ──parseDocument()──► CardDocument ◄──► editorStore (Zustand, undo/redo)
                                        │                   ▲
                                        │                   │ user edits
                                        ├──► CanvasController ──► Fabric.js canvas
                                        ├──► renderToCanvas() ──► PNG, JPG, previews, thumbnails
                                        └──► renderSvg() ───────► SVG ──svg2pdf──► PDF
```

Fabric.js never owns state. It draws the document and reports what the person did; `CanvasController` turns that into a store update. Changes are immutable, so undo is a list of earlier documents.

## Folders

| Path | Contents |
| --- | --- |
| `src/data` | Categories, templates, decorations, patterns, fonts, prices, FAQ and SEO text |
| `src/types` | The document model |
| `src/features/editor` | Document logic, asset loading, Fabric objects, canvas controller, panel actions |
| `src/features/templates` | Placeholder engine |
| `src/features/exports` | SVG renderer, text outlining, paper sizes, DPI metadata |
| `src/features/storage` | IndexedDB schema |
| `src/features/account` | Google sign-in and synchronisation. See [Accounts](ACCOUNTS.md) |
| `src/features/payments` | `PaymentProvider`, mock, entitlements |
| `src/services` | The API that pages and components use |
| `src/store` | Editor state |
| `src/components/ui` | shadcn-style components on Radix UI |
| `scripts/templates` | Source of the artwork and template designs |
| `tools/previews` | Development page that draws preview pictures |

## Units

Cards use pixels at 300 per inch, so 1500 × 2100 is 5 × 7 inches. `x` and `y` are the top-left corner of the unrotated box; `angle` turns it around its centre.

## Templates

Each file in `src/data/templates` is one template. Elements may leave out anything that has a default. `loadTemplateDocument()` always returns a fresh copy, so an original cannot be changed.

**Placeholders.** Text may contain `{{personName}}` or a formatted date such as `{{eventDate:day}}` (`full`, `long`, `short`, `weekday`, `day`, `month`, `mon`, `year`, `dots`). A line whose fields are all empty disappears. A template defines its own fields in `fields`; the nine standard ones are always added.

**Fitting.** `maxLines` makes text shrink rather than wrap further, which keeps long names off the artwork.

**Add a template.** Add it to `scripts/templates/designs.mjs`, then run `npm run templates` and `npm run previews`. The unit tests check its fonts, fields and artwork.

**Add a category.** Add an entry to `src/data/categories.json`, and its search title, wording ideas and tips to `src/data/category-guides.ts`.

## Exports

**PDF and SVG** are vector. HarfBuzz shapes each line with the same font file as the screen and the glyph outlines are written as paths. Fonts therefore look identical everywhere, Devanagari conjuncts survive, and no font has to be embedded. The trade-off is that text in the PDF cannot be selected or searched. If a font lacks a character, an emoji for example, that one text element is embedded as a 300 DPI picture. Photos are embedded at their own resolution.

**PNG and JPG** are drawn by Fabric at 150 or 300 DPI, with the resolution written into the file.

**Resizing** (`resizeDocument`) scales evenly, keeps corner artwork in its corner, and lets borders and full-width panels grow. Nothing is stretched.

## Routing and SEO

The brief suggested HashRouter. This project uses normal addresses instead and writes a real HTML file for every page at build time (`scripts/prerender.mjs`), because:

- a refresh or shared link gets a true 200 response on GitHub Pages
- search engines ignore everything after `#`, so a hash-routed site looks like a single page to them
- each page has its own title, description, preview picture and readable content without JavaScript

The pages are created once during the build. Nothing is rendered on a server at run time.

## Security

- Imported files pass through `parseDocument()`, which rebuilds them field by field. Colours must match a strict pattern, and pictures must be embedded raster images, so a design file cannot load remote content or inject markup into an export.
- There are no secrets in the project. The Firebase values are public identifiers; `firestore.rules` protects the data.
- Designs from an account are checked like imported files.
- Premium labels are presentation only. See [Future backend](FUTURE_BACKEND.md).

## Decisions about versions

- **TypeScript 6.0**, not 7: `typescript-eslint` 8.77 supports versions below 6.1.
- **jsdom override** in `package.json`: Fabric lists an older jsdom as an optional dependency for Node.js. It never reaches the browser, but the old version has a published security advisory.
- **shadcn/ui** components were written by hand in the shadcn pattern. `components.json` is ready for the CLI.

## Limits

- Without an account, designs stay in one browser and move only as files.
- Bold and italic are offered only where the font has a real bold or italic.
- PDFs use RGB colour. A print shop that needs CMYK will convert them.
