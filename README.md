# playwright-mcp #1571 reproduction

Minimal Node.js script that connects to `@playwright/mcp --extension` over
stdio and calls `browser_navigate`. Demonstrates
[microsoft/playwright-mcp#1571](https://github.com/microsoft/playwright-mcp/issues/1571).

## Steps

1. Install the **Playwright MCP Bridge** extension from the Chrome Web Store.
2. Open the extension's status page and copy the
   `PLAYWRIGHT_MCP_EXTENSION_TOKEN` value.
3. Install dependencies:
   ```sh
   npm install
   ```
4. Run the repro, passing the token:
   ```sh
   PLAYWRIGHT_MCP_EXTENSION_TOKEN=<token from extension> npm start
   ```

## Expected

`browser_navigate` opens `https://playwright.dev` in the tab connected via
the bridge extension.

## Actual

The tool call times out:

```
Error: Extension connection timeout. Make sure the "Playwright MCP Bridge" extension is installed.
```

The extension's status page never leaves *"No MCP clients are currently
connected"*.

## Files

- [repro.mjs](repro.mjs) — the reproduction script
- [.mcp.json](.mcp.json) — Claude Code MCP client config from the issue, for
  reference
