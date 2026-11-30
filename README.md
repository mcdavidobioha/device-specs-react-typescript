# Phonebase Device Specs — React and TypeScript

This is the React frontend for the original [Phonebase PHP project](https://github.com/mcdavidobioha/phonebase-device-specs-php). It keeps the manufacturer → model → full spec sheet flow and uses Phonebase’s existing JSON API. Specs and device photos come from GSMArena through that API.

| Manufacturer search and model selection | Full spec sheet |
| --- | --- |
| ![Phonebase search with Samsung selected and Galaxy F70 ready to view](docs/screenshots/phonebase-search.png) | ![Galaxy F70 photo, key specs, and grouped specifications](docs/screenshots/phonebase-specifications.png) |

## Run locally

Start the PHP API in one terminal. It needs PHP with cURL and outbound HTTPS access to GSMArena.

```sh
git clone https://github.com/mcdavidobioha/phonebase-device-specs-php.git
cd phonebase-device-specs-php
php -S 127.0.0.1:8000 -t .
```

In a second terminal, start React. Use Node.js 20.19+ on the 20.x line, or 22.12 or later.

```sh
git clone https://github.com/mcdavidobioha/device-specs-react-typescript.git
cd device-specs-react-typescript
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), or the URL printed by Vite. The React app uses `http://127.0.0.1:8000/core/controllers/lib/index.php` by default. The PHP installer is only needed for the legacy web UI.

## Usage examples

1. Type **Samsung** in **Phone manufacturer or model**. Choose the autocomplete suggestion or finish typing, then click **Search**.
2. Pick **Galaxy F70** under **Select Phone Model** and click **View**. Open groups such as **Display** or **Battery** to see the original API’s spec fields.
3. Open **Share → Copy link**, or try this [local Galaxy F70 spec sheet](http://localhost:5173/?q=samsung_galaxy_f70_5g-15014) while both servers are running. The `?q=` parameter is the same model slug the legacy Phonebase UI uses.

## Build for deployment

Set `VITE_PHONEBASE_API_URL` to the full URL of your hosted PHP API before building:

```sh
VITE_PHONEBASE_API_URL=https://phonebase.example.com/core/controllers/lib/index.php npm run build
```

Serve `dist/` from a static host. The configured API must be reachable from visitors’ browsers and allow CORS. A frontend served over HTTPS needs an HTTPS API endpoint.
