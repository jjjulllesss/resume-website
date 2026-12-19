# Resume Website

A modern resume website built with React, Vite, and Tailwind CSS.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Update your information in `data.js`

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Updating the downloadable CV

The site's print layout uses `data.js` and is shared with the downloadable CV. After editing CV content or print styles, run the dev server and open the home page in Chromium. Print to **Save as PDF** with A4 paper, default margins, 100% scale, and browser headers and footers disabled. Save the one-page result as `public/Jules_Mermet-Husson_CV.pdf`.

## License

MIT

## Build, preview and checks

Use Node.js 22 or later. `npm run build` generates the HTML, `/index.html.md`, `/resume.json`, and `/llms.txt` from the resume data. `npm run preview` serves the built files and supports content negotiation through the `Accept` header at `/` and `/index.html`. Run `npm test` after building to exercise the generated routes.

The build fetches Medium's RSS feed directly and reuses a local cache for six hours. If Medium is unavailable, the build uses the last successful fetch or the checked-in snapshot. `npm run refresh:medium` refreshes the checked-in snapshot. Set `MEDIUM_OFFLINE=1` for a deterministic build from that snapshot, as the CI workflow does.
