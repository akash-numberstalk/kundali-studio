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
A production deployment needs the same proxy on its own server.
