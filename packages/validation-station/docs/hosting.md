# Hosting the web component

> **Note:** Start with the [package README](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#readme) for install, hosting and a working Coded Action App.

The widget renders the Validation Station web component, [`@uipath/du-validation-station-wc`](https://www.npmjs.com/package/@uipath/du-validation-station-wc). `configureValidationStationWc` loads it at runtime from a folder you serve. The README's [Host the web component](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#host-the-web-component) covers the default setup; this page covers the rest.

## Where it is served

The web component is served with your app, from the same place as the app's own files. By default, the widget loads it from `du-vs-wc` under your app's base path: `/du-vs-wc` on a plain host, or under the deployed app's path in a Coded App. To put it in another folder of your app, pass `deploymentUrl`:

```ts
import { getAppBase } from "@uipath/uipath-typescript";
import {
  configureValidationStationWc,
  joinDeploymentUrl,
} from "@uipath/ui-widgets-validation-station";

configureValidationStationWc({
  deploymentUrl: joinDeploymentUrl(getAppBase(), "vendor/du-vs-wc"),
  includeFonts: true,
});
```

`joinDeploymentUrl(base, path)` joins the two with exactly one slash.

The folder must keep the package's own layout, since the web component finds its files relative to `main.js`. Copying the package folder as it is does that:

```
du-vs-wc/
├── main.js          ← entry, plus its chunk-*.js siblings
├── polyfills.js
├── styles.css
├── fonts.css        ← Material Icons, loaded with includeFonts
├── media/           ← the font files fonts.css references
└── du-assets/       ← PDF rendering, translations, the business-rules executor
```

## Staging it

Vite serves `public/` as it is in dev and copies it to `dist/` on build, so copying the package to `public/du-vs-wc` is all the hosting a Vite app needs. The [`stage-du-wc.mjs`](https://github.com/UiPath/uipath-typescript/blob/main/samples/document-validation-app/scripts/stage-du-wc.mjs) script from the samples does the copy, checks the files are there, and skips the copy when the staged version is already current.

> **Note: With pnpm, add the web component to your app**
> The script finds `@uipath/du-validation-station-wc` from your app's root. npm puts the widget's copy there; pnpm doesn't, so the script fails. Add it to your app's `devDependencies` at the version the widget depends on, which `npm view @uipath/ui-widgets-validation-station dependencies` shows. The same applies under npm if another package in your app needs a different version of it.

## Fonts

`fonts.css` carries only Material Icons, which the web component needs for its icons; without them, icons render as words such as `expand_more`. Pass `includeFonts: true` unless your app already loads them.

The text inherits your app's font. For the UiPath typography, install [`@uipath/apollo-fonts`](https://www.npmjs.com/package/@uipath/apollo-fonts) and import its `font.css`. It includes Material Icons, so `includeFonts` can then stay off.

## Notes

- **Call it once.** The load is cached for the page, so a second call with another `deploymentUrl` is ignored. A failed load isn't cached: call again to retry.
- **Errors come through the returned promise.** A wrong URL or a 404 rejects it; the widget just stays on its loading state.
- **`media/` and `du-assets/` load later,** when the web component renders. If they are missing, the promise still resolves: fonts don't load, PDFs and translations fail quietly, and business-rules validation fails.
- **`deploymentUrl` can be a function** returning a string or a promise of one, when the URL isn't known up front. It is called once per load.
- **`deploymentUrl` is a script source.** The loader adds a `<script type="module">` from it, so take it from a literal or a build-time constant, never from `location`, a query parameter or other user input.
- **CSP.** From your own origin, `script-src 'self'` is enough. From another origin, add it to `script-src` and `style-src`; the loader has no Subresource Integrity option.
- **Version skew.** The URL decides which web component version runs; nothing checks it against the one installed. Restage after every upgrade of this package, so the hosted copy stays at the version the widget depends on.
