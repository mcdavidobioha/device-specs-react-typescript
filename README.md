# Device Specs — React and TypeScript

A standalone phone catalog and comparison app. Search by model or chipset, filter by brand, and compare up to three phones across nine specifications. Share the page URL to restore the selected devices.

The catalog contains fictional devices and specifications. It runs entirely in the browser and needs no backend or API key.

| Device catalog | Side-by-side comparison |
| --- | --- |
| ![Catalog showing search, brand filtering, and six sample phones](docs/screenshots/react-catalog.png) | ![Three phones compared across nine specifications](docs/screenshots/react-comparison.png) |

## Run locally

Requires Node.js 20.19+ on the 20.x line, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check and build the app. Publish `dist/` to a static host, or run `npm run preview` to check the build locally.

The original [Phonebase PHP viewer and JSON API](https://github.com/mcdavidobioha/phonebase-device-specs-php) lives in its own repository.
