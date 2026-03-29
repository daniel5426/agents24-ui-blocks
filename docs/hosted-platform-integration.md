# Hosted Platform Integration Guide

Last Updated: 2026-03-29

The Talmudpedia platform built-in `UI Blocks` tool emits a strict `ui_blocks_bundle` output.

Hosted `classic-chat` support is the first-party v1 integration target.

For custom frontends:

- install `@agents24/ui-blocks-contract`
- install `@agents24/ui-blocks-react`
- run `npx @agents24/ui-blocks-react init`
- render any tool output whose `kind` is `ui_blocks_bundle` with the local generated source
