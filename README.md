# PC Build Picker

A React and TypeScript starter for a PC build sharing exercise.

## Run locally

Use Node.js 20 or newer and npm.

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL Vite prints. Run `npm run build` to type-check and build the app.

## Exercise

Implement sharing for the supplied PC build picker. A user can already select one
part per slot and review their selections. Once every slot is filled, they should
be able to share a URL that restores the exact parts in a fresh browser session.

- The app has no accounts. Creating a link must work without writing any
  server-side state. A recipient needs only the URL and the app's fixed catalog.
- Every complete build must be shareable. The catalog is a fictional fixture, so
  any combination of parts is allowed.
- An invalid link should give the user feedback and leave the picker usable.

The starter includes the catalog, selection form, summary, and a share button
with a placeholder handler. You can start with any reversible URL format. Under
`frontend/src`, `catalog.ts` defines the slots and SKU IDs, and `App.tsx` owns
selections and the share button.

## Screenshots

### Empty picker

![Empty picker with six unselected slots and a disabled share button](docs/screenshots/empty-picker.png)

### Completed build

Clicking **Copy share link** displays the starter's placeholder message.

![Completed build with all six parts in the summary and the share placeholder message](docs/screenshots/completed-build.png)
