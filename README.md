# Phonebase Device Specs — React and TypeScript

This React and TypeScript port of [Phonebase](https://github.com/mcdavidobioha/phonebase-device-specs-php) keeps the manufacturer → model → full spec sheet flow. A bundled Node.js engine fetches live data from GSMArena and serves it at `/api` on the same host as the UI. No separately deployed API or PHP server is needed.

| Manufacturer search and model selection | Full spec sheet |
| --- | --- |
| ![Phonebase search with Samsung selected and Galaxy F70 ready to view](docs/screenshots/phonebase-search.png) | ![Galaxy F70 photo, key specs, and grouped specifications](docs/screenshots/phonebase-specifications.png) |

## Run locally

Use Node.js 22.12+ and outbound HTTPS access to GSMArena.

```sh
git clone https://github.com/mcdavidobioha/device-specs-react-typescript.git
cd device-specs-react-typescript
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), or the URL printed by Vite. The dev server runs both the UI and its embedded API.

## Usage examples

1. Type **Samsung** in **Phone manufacturer or model**, then click **Search**. You can also search for **Samsung Galaxy F70** to narrow the results.
2. Pick **Galaxy F70** under **Select Phone Model** and click **View**. Open groups such as **Display** or **Battery** to see the spec fields.
3. Open **Share → Copy link**, or try this [local Galaxy F70 spec sheet](http://localhost:5173/?q=samsung_galaxy_f70_5g-15014). The `?q=` parameter uses the same model slug as the legacy Phonebase UI.

If GSMArena blocks a model-only search, include the manufacturer name so the app can search that manufacturer’s catalog instead.

## Build for deployment

Deploy this repo as a Node.js service. The production server serves the built UI and `/api` together:

```sh
npm ci
npm run build
npm start
```

Open [http://localhost:8000](http://localhost:8000). The server listens on `HOST` (default `0.0.0.0`) and `PORT` (default `8000`). Use `/health` as the service health check.

The embedded engine in `server/engine/` is copied from the [standalone Node.js Phonebase API](https://github.com/mcdavidobioha/phonebase-api-nodejs-typescript/tree/e1dab3a/src). That API can be deployed on its own for other clients.
