# UiPath UI Widgets

[![Test](https://github.com/UiPath/uipath-ui-widgets/actions/workflows/test.yml/badge.svg)](https://github.com/UiPath/uipath-ui-widgets/actions/workflows/test.yml)
[![Build & Deploy](https://github.com/UiPath/uipath-ui-widgets/actions/workflows/build.yml/badge.svg)](https://github.com/UiPath/uipath-ui-widgets/actions/workflows/build.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Storybook](https://img.shields.io/badge/Storybook-10.2-ff4785.svg)](https://storybook.js.org/)

A collection of reusable React UI components for UiPath applications.

## 📦 Packages

### [@uipath/ui-widgets-datatable](./packages/datatable)

A powerful and flexible datatable component with full CRUD support, master-detail views, inline editing, and more.

**Features:**

- ✅ Full CRUD operations (Create, Read, Update, Delete)
- 📊 Master-detail view with grouping
- ✏️ Inline editing with multiple field types
- 🔍 Filtering, sorting, and pagination
- 🎨 Customizable columns and styling
- 🔗 Foreign key relationship support
- 📝 Diff viewer for change review
- ✅ Comprehensive test coverage

### [@uipath/ui-widgets-multi-file-upload](./packages/multi-file-upload)

A multi-file upload component that allows users to select and upload multiple files to a UiPath bucket.

**Features:**

- 📁 Multiple file selection
- ☁️ Upload to UiPath buckets
- ✅ Success/error callbacks
- 🔍 File type filtering
- 📏 File size limits
- 📂 Custom path support

### [@uipath/ui-widgets-external-auth](./packages/external-auth)

A provider-agnostic sign-in widget that renders one button per configured authentication provider and starts login directly at that provider's IdP.

**Features:**

- 🔑 Built-in OIDC authorization-code redirect (CSRF `state` + PKCE) for providers like Google and UAE PASS
- 🔧 Per-provider `onSignIn` override (sync or async) — required for SAML 2.0 backend-initiated flows
- 🎨 apollo-wind design-system styling, custom icons per provider
- 📊 Product telemetry for sign-in attempts and redirect outcomes

### [@uipath/ui-widgets-conversational-agent-chat](./packages/conversational-agent-chat)

A chat interface powered by UiPath Conversational Agents.

**Features:**

- 💬 Real-time streaming responses from conversational agents
- 🗂️ Conversation history and management
- 🎨 Built on UiPath Apollo React components
- 🔌 Powered by the UiPath TypeScript SDK

### [@uipath/ui-widgets-validation-station](./packages/validation-station)

A React wrapper for the UiPath Document Understanding Validation Station.

**Features:**

- 📄 Document validation and review UI as a React component
- ⚙️ Handles web component loading and bucket artifact fetching
- 🧩 Declarative props API for all Validation Station features

### [@uipath/ui-widgets-classification-station](./packages/classification-station)

A React wrapper for the UiPath Document Understanding Classification Station.

**Features:**

- 🗂️ Split and classify review UI as a React component
- ⚙️ Handles web component loading, bucket artifact fetching and the validated-classification write-back
- 🧩 Declarative props API for the station's inputs and outputs
- 🧱 Its classification form and document viewer as separate widgets, linked by a shared instance id, for a layout of your own

### [@uipath/ui-widgets-document-viewer](./packages/document-viewer)

A React wrapper for the UiPath Document Understanding document viewer.

**Features:**

- 📄 The Validation and Classification Station document viewer, on its own
- 🔗 Links to your own form through content references — highlight in, selection out
- ⚙️ Handles web component loading and bucket artifact fetching

### [@uipath/ui-widgets-pdf-viewer](./packages/pdf-viewer)

A PDF viewer widget for UiPath coded apps.

**Features:**

- 📄 Renders PDFs from Orchestrator Storage Buckets, Data Fabric entity attachments, or plain URLs/Blobs
- 🧰 Prop-toggleable toolbar, selectable text, built-in loading/error states
- 📦 pdf.js worker ships inside the package — no CDN or bundler configuration, works behind enterprise CSP/firewalls

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development

```bash
# Start development server
npm run dev

# Build all packages
npm run build

# Run linter
npm run lint

# Start Storybook
npm run storybook

# Build Storybook
npm run build-storybook
```

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## 📚 Storybook

This project uses Storybook for component documentation and development. Storybook provides an interactive UI for viewing and testing components in isolation.

### Running Storybook Locally

```bash
npm run storybook
```

This will start Storybook on [http://localhost:6006](http://localhost:6006).

### Building Storybook

```bash
npm run build-storybook
```

This creates a static build of Storybook in the `storybook-static` directory.

### Deployment

Storybook is deployed to GitHub Pages by the **Publish SDK package** workflow on `latest` and `beta` runs; `dev` builds skip it.

## 🚀 Publishing

Packages are published with the **Publish SDK package** workflow (Actions → Publish SDK package → Run workflow), picking the release channel with the **tag** dropdown:

- **latest** — stable release; requires `production` environment approval. Publishes the selected package to npm and GitHub Packages as `latest` and deploys Storybook. The version must be stable (no prerelease suffix).
- **beta** — public prerelease; requires `production` environment approval. Publishes to npm and GitHub Packages under the `beta` dist-tag and deploys Storybook — `latest` is never moved. The version must be a prerelease (e.g. `1.0.0-beta.2`).
- **dev** — internal build; no approval needed. Publishes only to GitHub Packages under the `dev` dist-tag — npm and the Storybook deploy are skipped. The version must be a prerelease; the run fails fast otherwise.

### First release of a new widget

The workflow publishes to npm with Trusted Publishing (OIDC), and npm only lets you configure a trusted publisher on a package that **already exists**. So the very first npm release of a new widget cannot go through the workflow — the `npm publish` step fails with a `404` on `PUT https://registry.npmjs.org/@uipath%2f…`. Do it by hand once:

1. Bump the widget to a stable version (e.g. `1.0.0`) and merge that to `develop`.
2. An owner of the `@uipath` npm org runs, from the repo root:
   ```bash
   npm login
   npm run build -w packages/<widget>
   npm publish -w packages/<widget> --access public
   ```
   Any other account gets a `404`/`403` — that means no publish rights on the `@uipath` scope, not a broken package.

Every later version of that widget goes through the workflow as usual.

### Installing a published widget

Each channel is installed by its dist-tag — no version numbers needed:

```bash
npm install @uipath/ui-widgets-pdf-viewer          # latest (stable)
npm install @uipath/ui-widgets-pdf-viewer@beta     # beta
npm install @uipath/ui-widgets-pdf-viewer@dev      # dev
```

`latest` and `beta` come from public npm and need no setup. `dev` builds exist only in GitHub Packages, so they need a **classic** GitHub PAT with the `read:packages` scope, authorized for the UiPath org (**Configure SSO**):

```bash
# ~/.npmrc (personal — never commit a token)
//npm.pkg.github.com/:_authToken=YOUR_TOKEN

# project .npmrc (safe to commit)
@uipath:registry=https://npm.pkg.github.com
```

## 📁 Project Structure

```
uipath-ui-widgets/
├── packages/
│   ├── classification-station/     # Document Understanding Classification Station wrapper
│   ├── conversational-agent-chat/  # Conversational agent chat widget
│   ├── datatable/                  # DataTable component
│   ├── document-viewer/            # Document Understanding document viewer wrapper
│   ├── external-auth/              # Provider-agnostic sign-in widget
│   ├── multi-file-upload/          # Multi-file upload to storage buckets
│   ├── pdf-viewer/                 # PDF viewer widget
│   └── validation-station/         # Document Understanding Validation Station wrapper
├── samples/                        # Sample applications
└── package.json
```

## 🧪 Testing

This project follows testing best practices with comprehensive unit test coverage:

- **Test Framework**: Vitest
- **Testing Library**: React Testing Library
- **Coverage Target**: 80%+ for statements, branches, functions, and lines

Key testing principles:

- ✅ Test behavior, not implementation
- ✅ Use accessible queries
- ✅ Follow AAA pattern (Arrange-Act-Assert)
- ✅ Mock external dependencies
- ✅ Test edge cases and error states

## 🛠️ Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **ag-Grid** - Data grid component
- **Material-UI** - UI components
- **Vitest** - Test runner
- **React Testing Library** - Component testing

## React Compiler

The React Compiler is enabled on this project. See [React Compiler documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
