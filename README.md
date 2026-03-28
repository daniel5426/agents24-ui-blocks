# Agents24 UI Blocks

Last Updated: 2026-03-29

`Agents24 UI Blocks` is the canonical OSS home for the `UI Blocks` contract and React renderer used by the Talmudpedia platform built-in tool.

## Packages

- `@agents24/ui-blocks-contract`
  - framework-neutral TypeScript types, Zod validation, and canonical contract constants
- `@agents24/ui-blocks-react`
  - React renderer and loading skeleton for the starter `UI Blocks` bundle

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
pnpm install
pnpm build
pnpm test
```

See:

- [Install Guide](./docs/install.md)
- [Hosted Platform Integration Guide](./docs/hosted-platform-integration.md)

