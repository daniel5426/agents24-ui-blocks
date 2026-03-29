# Install Guide

Last Updated: 2026-03-29

## Custom Frontend

Install both packages:

```bash
npm install @agents24/ui-blocks-contract @agents24/ui-blocks-react
```

Then install editable local source files into your app:

```bash
npx @agents24/ui-blocks-react init
```

The installer writes source files into:

- `src/components/ui-blocks`

Import the local renderer from your app code:

```ts
import { UIBlocksBundleView } from "./components/ui-blocks";
```

V1 ownership rule:

- the contract stays in npm via `@agents24/ui-blocks-contract`
- copied UI source is user-owned after install
- future npm updates do not auto-update generated source
- automatic merge/update tooling is out of scope in v1

## Contract Kind

Canonical output:

- `kind: "ui_blocks_bundle"`
- `contract_version: "v1"`
