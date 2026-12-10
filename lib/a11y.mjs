// Runs axe-core on each URL and prints {url: {ruleId: nodeCount}} as JSON.
// Usage: node a11y.mjs <axe.min.js> <host-resolver-rule|-> <url>...
// The rule (e.g. "MAP site.test 127.0.0.1:8123") lets the page load under its real host name.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(process.env.ACE_QA_PLAYWRIGHT || import.meta.url);
const { chromium } = require('playwright');
const [axePath, rule, ...urls] = process.argv.slice(2);
const axe = readFileSync(axePath, 'utf8');
// Playwright's own browser first; otherwise any Chromium named in ACE_QA_CHROMIUM (a shared cache can hold
// a different build from the one this Playwright expects).
const args = rule && rule !== '-' ? ['--host-resolver-rules=' + rule] : [];
let browser;
try {
	browser = await chromium.launch({ args });
} catch (error) {
	if (!process.env.ACE_QA_CHROMIUM) throw error;
	browser = await chromium.launch({ args, executablePath: process.env.ACE_QA_CHROMIUM });
}
const context = await browser.newContext();
const out = {};
for (const url of urls) {
	const page = await context.newPage();
	const response = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
	await page.addScriptTag({ content: axe });
	const result = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
	out[url] = { status: response ? response.status() : 0, violations: Object.fromEntries(result.violations.map((v) => [v.id, v.nodes.length])) };
	await page.close();
}
await browser.close();
console.log(JSON.stringify(out));
