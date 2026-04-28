// Reproduction script for https://github.com/microsoft/playwright-mcp/issues/1571
//
// Usage:
//   1. Install the "Playwright MCP Bridge" extension in Chrome and copy the token.
//   2. Put the token into .mcp.json (PLAYWRIGHT_MCP_EXTENSION_TOKEN).
//   3. npm install
//   4. npm start
//
// Expected: browser_navigate opens https://playwright.dev in the connected tab.
// Actual (issue #1571): the tool call times out with
//   "Extension connection timeout. Make sure the 'Playwright MCP Bridge' extension is installed."

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('./.mcp.json', import.meta.url), 'utf8'));
const server = config.mcpServers.playwright;

if (!server.env?.PLAYWRIGHT_MCP_EXTENSION_TOKEN
    || server.env.PLAYWRIGHT_MCP_EXTENSION_TOKEN.startsWith('REPLACE_')) {
  console.error('Set PLAYWRIGHT_MCP_EXTENSION_TOKEN in .mcp.json to the token shown by the Playwright MCP Bridge extension.');
  process.exit(1);
}

const transport = new StdioClientTransport({
  command: server.command,
  args: server.args,
  env: { ...process.env, ...server.env },
  stderr: 'inherit',
});

const client = new Client({ name: 'repro-1571', version: '0.0.0' });

console.log(`Spawning: ${server.command} ${server.args.join(' ')}`);
await client.connect(transport);

const { tools } = await client.listTools();
console.log(`Connected. ${tools.length} tools available.`);

console.log('Calling browser_navigate -> https://playwright.dev ...');
try {
  const result = await client.callTool({
    name: 'browser_navigate',
    arguments: { url: 'https://playwright.dev' },
  });
  console.log('Result:');
  console.log(JSON.stringify(result, null, 2));
} catch (err) {
  console.error('Tool call failed:', err);
  process.exitCode = 1;
} finally {
  await client.close();
}
