# Prayer Site (prototype)

## Quick start (local)
1. `npm install`
2. `npm start`
3. Open http://localhost:3000

The frontend calls a serverless endpoint at `/api/getVerse`. For local development you can:
- Use Vercel's local dev (`vercel dev`) or
- Run a simple proxy dev server that serves `api/getVerse.js` via Node (quick option: deploy to Vercel for easy testing).

## Deploy to Vercel (recommended quick path)
1. Push this repo to GitHub.
2. Sign in to Vercel and select "Import Project" → pick your repo.
3. Vercel auto-detects CRA. Set Build Command: `npm run build`, Output Directory: `build`.
4. Add environment variables (if you plan to enable ESV/NKJV):
   - `SCRIPTURE_PROVIDER_URL` (e.g. `https://api.esv.org/v3/passage/text/?q=`)
   - `SCRIPTURE_PROVIDER_KEY`
5. Deploy. Vercel will give you a public URL (e.g. `https://your-project.vercel.app`).

## Notes
- ASV data is stored at `data/asv.json` (public domain). Expand as desired.
- ESV/NKJV/etc. require provider keys and license compliance — keep keys in environment variables.
- For high-fidelity PDFs or legal/copyright reasons, prefer server-side PDF generation (Puppeteer) and server-side storage of copyrighted text.
