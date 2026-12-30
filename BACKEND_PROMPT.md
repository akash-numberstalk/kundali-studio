# Task: Add the Sugandhith astrology APIs for the admin dashboard

## Goal

The admin dashboard needs Vedic astrology screens: kundli, divisional charts, doshas, remedies, matching, panchang and KP astrology. Add backend endpoints in `numbers-talk-backend` that proxy the Sugandhith API (`https://api.sugandhith.in/v1`). The dashboard must never receive or send the provider key.

A working React prototype (`kundli-studio`) already calls every endpoint below. Ask for it if you want to see how the responses are used.

## What already exists

Reuse it; do not write a second integration.

- `src/modules/freeService/astrology/sugandhith.service.js`: `call({ endpoint, method, input })`. It reads `SUGANDHITH_ASTROLOGY_API_TOKEN` and `SUGANDHITH_ASTROLOGY_API_URL`, adds the Bearer header, sets timeouts and maps provider errors.
- `src/modules/freeService/astrology/sugandhith.routes.js`: Joi schemas, `withLocation`, `birth`, `preferCoordinates`, and a route table.
- `tests/sugandhithAstrology.test.js`
- These routes are served at `/v1/free-services/astrology/sugandhith/*` for the roles `user` and `guru` only. **Admins cannot call them.**

## 1. Admin access

Expose the endpoints at `/v1/astrology-studio/*`.

- Protect them with `adminAuth` and `authorize(...)`, following the other admin routes. Confirm with the project owner which admin roles and which `checkFeaturePermission` feature apply.
- Share the schemas and route table with the existing user/guru router instead of copying them.
- Add a per-admin rate limit with `securityRateLimit`, 120 requests per minute. One divisional chart screen makes 16 calls, so 30 per minute is too low.
- Do not mount this under `/v1/admin`: that prefix runs the activity logger and cache invalidation on every POST, and these POSTs only read data.
- Do not change the behaviour of the existing user/guru routes, other than the additions in section 2 that they pick up through the shared table.

## 2. Endpoints

All are `POST` with a JSON body, except `GET geo/search?q=`. The path after `/v1/astrology-studio/` is the same as the provider path after `/v1/`.

### Field groups

- **location:** `place` (string), or `lat` and `lon` together; optional `tz` (-14 to 14); `lang` (`en` | `hi`)
- **birth:** `date` (YYYY-MM-DD, required), `time` (HH:MM, required), location, optional `name`, `gender` (`M` | `F`)

### Already in the route table

| Endpoint | Body | Change needed |
|---|---|---|
| `kundli` | birth | none |
| `kundli/bhava` | birth | none |
| `kundli/chart` | birth, `varga` | **Add** `palette` (saffron, maroon, gold, royal, forest, violet, rose, night, mono). It is rejected today. |
| `kundli/shadbala` | birth | none |
| `dasha` | birth | none |
| `dosha/manglik`, `dosha/kaalsarp`, `dosha/pitra` | birth | none |
| `dosha/sadesati` | birth, optional `on` | none |
| `remedies/gemstones` | birth | none |
| `kp/ruling-planets` | location, `on`, `at`, `ayanamsa` | none |
| `GET geo/search` | `q` | none. The provider does not bill this call. |

### New

| Endpoint | Body |
|---|---|
| `kundli/varga` | birth (returns all 16 charts, D1 to D60, with readings) |
| `kundli/lalkitab` | birth |
| `kundli/dosha` | birth (all doshas and remedies in one call) |
| `remedies/rudraksha` | birth |
| `remedies/puja` | birth |
| `match` | `boy`: birth, `girl`: birth, `lang` |
| `panchang` | location, `date` |
| `panchang/month` | location, `year`, `month` (1-12) |
| `panchang/festivals` | location, `year` (1800-2200) |
| `kp/chart` | birth, `ayanamsa`, optional `levels` (1-5), `node` (`true` \| `mean`), `orb`, `on`, `palette`, `ayanamsaOffset` (-5 to 5) |
| `kp/horary` | location, `number` (1-249, required), `on`, `at`, `ayanamsa`, `orb` |
| `kp/transit` | `on`, `at`, `tz`, `ayanamsa`, `orb`, `lang`, optional `birth` object |
| `kp/rectify` | birth, `window` (5-360 minutes), `judgedOn`, `judgedAt`, `ayanamsa` |

Keep the existing `kundli/kp` and `transit` routes, because other clients may use them. The dashboard uses the new `kp/chart` and `kp/transit`.

## 3. Rules

1. **Ayanamsa:** every `kp/*` call from the dashboard uses `kpnewcomb`. In the admin router, default it to `kpnewcomb` when it is missing.
2. **Coordinates win:** when `lat` and `lon` are present, remove `place` before calling the provider. Apply this to the root object, `birth`, **`boy` and `girl`**. The current code handles only the root and `birth`.
3. **Time zone:** the dashboard sends `tz: 5.5` for Indian and typed places, and omits it for a place picked outside India. Pass it through as received. Do not add a server-side default, which would break foreign birth places.
4. **Language:** the provider defaults to Hindi, so always forward `lang`; default it to `en`.
5. **Responses:** keep the current format, `{ "success": true, "data": ... }` with `Cache-Control: no-store`, sent as a Buffer so global serializers do not alter provider data. Chart endpoints return SVG strings inside `data`; pass them through unchanged.
6. **Errors:** keep `{ success: false, code, message }` with English messages. Never expose the provider token or raw Axios errors.
7. **Privacy:** birth details are personal data. Make sure the request logger and error alerts do not record these request bodies.
8. **Cost:** every successful provider call is billed. The dashboard caches identical requests for the browser tab. Do not add automatic retries on the server.

## Before you start

`SUGANDHITH_ASTROLOGY_API_TOKEN` on the server must belong to a plan that covers every endpoint above. The provider answers 403 for an endpoint outside the plan and 402 for an inactive plan. All of them responded with the key used for the prototype, which may not be the server's key.

## Sample responses

The `backend-samples/` folder, sent along with this document, holds one real provider response for each data endpoint (`kundli_chart.json` is `kundli/chart`). They use made-up birth details. Use them as mocks in tests.

## 4. Done when

- Every endpoint in section 2 works with an admin token at `/v1/astrology-studio/...`.
- A request with no token gets 401, and a `user` or `guru` token gets 403.
- Invalid input gets 400 without calling the provider.
- Tests cover the new schemas, `preferCoordinates` for `match`, and admin authorization, with the provider mocked so tests cost nothing.
- The existing Sugandhith test still passes.
- Reply with the list of final URLs, one sample request for each, and the roles and permission you applied.

## Sample requests

```json
POST /v1/astrology-studio/kundli/chart
{ "date": "1998-07-24", "time": "10:00", "lat": 25.337, "lon": 83.007, "tz": 5.5, "lang": "en", "varga": "D9", "palette": "saffron" }

POST /v1/astrology-studio/match
{ "boy": { "date": "1990-05-10", "time": "19:55", "place": "Mumbai" }, "girl": { "date": "1992-08-15", "time": "07:30", "place": "New Delhi" }, "lang": "en" }

POST /v1/astrology-studio/kp/horary
{ "number": 121, "place": "New Delhi", "on": "2026-12-30", "at": "10:00", "ayanamsa": "kpnewcomb", "lang": "en" }
```

Provider documentation: https://sugandhith.in/api
