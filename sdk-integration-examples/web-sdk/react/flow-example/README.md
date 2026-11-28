# React flow example: ID scan then face scan

A small React app that verifies a user's identity with the [IDVerse Web SDK](https://www.npmjs.com/package/@idverse/idv-sdk-web) (`@idverse/idv-sdk-web`). The user scans one ID document, sees the details read from it, then takes a selfie video. It uses the SDK's built-in screens for both captures.

```text
Start  ->  ID scan  ->  Your details  ->  Face scan  ->  Done
          (SDK UI)                       (SDK UI)
```

Full SDK documentation: [idvplatform.docs.idverse.com/docs/web-sdk](https://idvplatform.docs.idverse.com/docs/web-sdk).

## What you need

- Node.js 22.12 or later.
- An IDVerse tenant, with Tenant API credentials to create transactions.
- A device with a camera. A phone works best: see [Test on your phone](#test-on-your-phone).

## Run it

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in both values:

   ```bash
   VITE_SDK_SESSION_URL=https://<tenant_handle>.sessions.<region>.idverse.co/v1
   VITE_SDK_SESSION_TOKEN=<transaction_public_token>
   ```

   - `VITE_SDK_SESSION_URL` is your Sessions API URL, from the [Endpoints](https://idvplatform.docs.idverse.com/docs/api-key-management#view-your-api-urls) page in the Workspace.
   - `VITE_SDK_SESSION_TOKEN` is a session token. See [Get a session token](#get-a-session-token).

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open [https://localhost:5173](https://localhost:5173). The dev server uses a self-signed certificate, so your browser shows a warning the first time. Accept it to continue.

### Get a session token

Each verification needs its own session token. Get one from the Tenant API in two steps.

1. Get an [access token](https://idvplatform.docs.idverse.com/reference/get-access-token) with your Tenant API client ID and secret. It's valid for 30 minutes.

   ```bash
   curl --request POST \
     --url https://oauth.<region>.idverse.co/token \
     --user '<client_id>:<client_secret>' \
     --data grant_type=client_credentials
   ```

2. Call [Create Transaction](https://idvplatform.docs.idverse.com/reference/create-transaction) with the `access_token` from the response:

   ```bash
   curl --request POST \
     --url https://<tenant_handle>.api.<region>.idverse.co/v2/transaction/create \
     --header 'authorization: Bearer <access_token>' \
     --header 'content-type: application/json' \
     --data '{ "reference": "react-flow-example", "expires_in_seconds": 3600 }'
   ```

Put the `transaction_public_token` from the response in `.env.local`. Vite restarts the dev server when the file changes.

A token works for one session. When the flow finishes, the app calls `close()`, which ends the session, so create a new token before the next run.

### Test on your phone

```bash
npm run host
```

This also serves the app on your local network. Open the `Network` URL it prints on a phone on the same Wi-Fi, and accept the certificate warning. The camera only works over HTTPS, which is why the dev server uses a certificate.

## How it works

All the SDK code is in [`src/App.tsx`](src/App.tsx). The screens in `src/screens/` are plain React components with no SDK code.

| File | What it does |
| :--- | :--- |
| [`vite.config.ts`](vite.config.ts) | Copies the SDK's static assets (worker script, animations, sounds and images) from `node_modules` to `/idv-sdk-web/assets/`, and serves the dev server over HTTPS. |
| [`src/main.tsx`](src/main.tsx) | Calls `defineCustomElements()` to register the SDK's web components, with `resourcesUrl` pointing at the copied assets. |
| [`src/idv-sdk-web.d.ts`](src/idv-sdk-web.d.ts) | Lets TypeScript accept the `<idv-sdk-web>` tag in JSX. |
| [`src/App.tsx`](src/App.tsx) | Renders `<idv-sdk-web>`, sets its options, listens to its events and moves the user through the flow. |
| [`src/index.css`](src/index.css) | The app's styles, and the CSS variables that theme the SDK's screens to match. |
| [`index.html`](index.html) | Loads `idv-unsupported.js`, so browsers too old to run the SDK still see its "not supported" screen. |

### The flow in `App.tsx`

1. `<idv-sdk-web>` checks the session token as soon as it's on the page, then fires `authenticated`. The **Start** button is enabled once that's `true`.
2. **Start** calls `startIDScan()`. The SDK loads its ID engine, showing its own loading screen, then runs the guided ID capture.
3. When the ID is captured, the SDK fires `scanSuccess` with `sdkType: "id-scan"`. The app shows the main fields from `result.details.documentInfo`, and calls `loadFaceScan()` to download the face engine in the background (eager loading).
4. **Continue** calls `startFaceScan()` once that load has finished. The SDK shows its face scan intro, then records the selfie video.
5. When the face scan passes, the SDK fires `scanSuccess` with `sdkType: "face-scan"`. The app calls `close()` to finalise the session, and shows the done screen.

The app also handles:

- `scanFail`: a capture didn't pass. The SDK tells the user and lets them retry, so the app only logs it.
- `faceScanClosed`: the user closed the face scan. The app goes back to the details screen so they can try again.
- `fatalError`: a problem the user can't fix by retrying the capture, such as an expired token. The app shows its error screen, except for camera and unsupported-browser errors, which the SDK shows its own screens for.

Each `scanSuccess` event includes an `id` for the uploaded document or selfie video. The app logs both to the browser console. In your app, send them to your server if you want to look up the results there.

### SDK options

The app sets options as properties on the element, rather than as JSX attributes. Properties are type-checked, and some attribute names aren't what you'd expect (`enableDFA` is `enable-d-f-a`). It sets only these, and leaves every other option at its default, including guided (semi-auto) capture:

| Property | Value | Why |
| :--- | :--- | :--- |
| `recognizers` | `["id-scan", "face-scan"]` | Turns on both captures. |
| `enableDFA` | `true` | Checks the ID for signs of tampering. Off by default. |
| `enableFaceMatch` | `true` | Compares the selfie with the photo on the ID. Off by default. |
| `faceScanIntroScreenLogoPath` | `"/lexisnexis-idverse-logo.svg"` | Shows your logo on the face scan intro. Use a path on your own site: full URLs are ignored. |

See the [API Reference](https://idvplatform.docs.idverse.com/docs/api) for every property, method and event, and [UI Customizations](https://idvplatform.docs.idverse.com/docs/ui-customisations) for the CSS variables and translation keys.

## Before you go to production

- Create the transaction on your server, and pass only the `transaction_public_token` to the page. Never put Tenant API credentials in front-end code.
- If your site uses a Content Security Policy, see [CSP Related Set Up](https://idvplatform.docs.idverse.com/docs/csp-set-up).
- Replace the LexisNexis IDVerse logo and colours with your own (`public/` and `src/index.css`).

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the dev server at `https://localhost:5173`. |
| `npm run host` | Same, and also serves on your local network. |
| `npm run build` | Type-checks and builds the app into `dist/`. |
| `npm run preview` | Serves the built app from `dist/`. |
| `npm run lint` | Lints the code with oxlint. |
