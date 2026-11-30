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

Open [http://localhost:5173](http://localhost:5173), or use the URL Vite prints.

## Usage examples

- **Find a phone by chipset:** Enter `Aster X2` in **Search devices** to find the Aster One Pro. Clear the search and select **Meridian** from **Brand** to see the Go and Trek.
- **Compare two phones:** Clear the search, set **Brand** to **All brands**, then click **Compare** on the Aster One Pro and Luma Studio cards. In the comparison table, look at refresh rate (120 Hz vs. 144 Hz) and battery capacity (4,900 mAh vs. 5,100 mAh). You can add one more phone or use **Clear selection** to start over.
- **Share a comparison:** Copy the address after selecting your phones. For example, [this local comparison URL](http://localhost:5173/?compare=aster-one-pro%2Cluma-studio#comparison) opens the same two devices side by side while the dev server is running. On a deployed copy, share the URL on that host.

## Build for deployment

Run `npm run build` to type-check and build the app. Publish `dist/` to a static host, or run `npm run preview` to check the build locally.

The original [Phonebase PHP viewer and JSON API](https://github.com/mcdavidobioha/phonebase-device-specs-php) lives in its own repository.
