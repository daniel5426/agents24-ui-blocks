# Agents24 UI Blocks

Last Updated: 2026-03-29

`Agents24 UI Blocks` is the canonical OSS home for the `UI Blocks` contract and the shadcn-style source installer used by the Talmudpedia platform built-in tool.

## Packages

- `@agents24/ui-blocks-contract`
  - framework-neutral TypeScript types, Zod validation, and canonical contract constants
- `@agents24/ui-blocks-react`
  - shadcn-style installer that writes editable React source files into your app under `src/components/ui-blocks`

## Starter Block Set

V1 ships a fixed starter set:

- `kpi`
- `pie`
- `bar`
- `compare`
- `table`
- `note`

## Install

```bash
npm install @agents24/ui-blocks-contract @agents24/ui-blocks-react
npx @agents24/ui-blocks-react init
```

See:

- [Install Guide](./docs/install.md)
- [Hosted Platform Integration Guide](./docs/hosted-platform-integration.md)
