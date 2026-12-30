# Kundli Studio

React + Vite front end for the [Sugandhith astrology API](https://sugandhith.in/api).

## Run

```bash
npm install
# put your key in .env → SUGANDHITH_API_KEY=...
npm run dev        # http://localhost:5180
```

## API key

The browser calls `/api/*`; the Vite server forwards it to `https://api.sugandhith.in/v1/*`
and adds the key there, so the key is never in the client bundle.
## Deploy on Vercel

[api/proxy.js](api/proxy.js) does the same forwarding in production, and [vercel.json](vercel.json)
routes `/api/*` to it. Add `SUGANDHITH_API_KEY` under Project → Settings → Environment Variables,
then redeploy. On any other host you need an equivalent proxy.
