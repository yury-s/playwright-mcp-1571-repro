// Reproduction script for https://github.com/microsoft/playwright-mcp/issues/1571
//
// Usage:
//   1. Install the "Playwright MCP Bridge" extension in Chrome and copy the token.
//   2. npm install
//   3. PLAYWRIGHT_MCP_EXTENSION_TOKEN=<token> npm start
//
// Expected: browser_navigate opens https://playwright.dev in the connected tab.
// Actual (issue #1571): the tool call times out with
//   "Extension connection timeout. Make sure the 'Playwright MCP Bridge' extension is installed."

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const token = process.env.PLAYWRIGHT_MCP_EXTENSION_TOKEN;
if (!token) {
  console.error('Set PLAYWRIGHT_MCP_EXTENSION_TOKEN to the token shown by the Playwright MCP Bridge extension.');
  process.exit(1);
}

const command = 'npx';
const args = ['-y', '@playwright/mcp@latest', '--extension'];

const transport = new StdioClientTransport({
  command,
  args,
  env: { ...process.env, PLAYWRIGHT_MCP_EXTENSION_TOKEN: token },
  stderr: 'inherit',
});

const client = new Client({ name: 'repro-1571', version: '0.0.0' });

console.log(`Spawning: ${command} ${args.join(' ')}`);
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
