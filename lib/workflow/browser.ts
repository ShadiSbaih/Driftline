import "server-only";
import puppeteer, { type Browser, type Page } from "puppeteer";

// Browser launcher — Launch Browser executor's backend.
// Tutorial path: local Puppeteer (`puppeteer.launch`, headless false
// while testing, true in the final runs).
// BrightData path (dashboard config only — no BrightData package was
// installed on camera):
// - BRIGHTDATA_WS_URL: Scraping Browser WebSocket URL → puppeteer.connect().
// - BRIGHTDATA_PROXY_SERVER (+ _USERNAME/_PASSWORD): proxy-server arg +
//   page.authenticate() on the proxy zone.
// Keyless fallback: plain local Puppeteer launch. If the launch fails
// (no Chromium available), the error propagates to the phase log.

export async function launchBrowser(): Promise<Browser> {
  const wsEndpoint = process.env.BRIGHTDATA_WS_URL;
  if (wsEndpoint) {
    return puppeteer.connect({ browserWSEndpoint: wsEndpoint });
  }
  const args = ["--no-sandbox", "--disable-setuid-sandbox"];
  const proxyServer = process.env.BRIGHTDATA_PROXY_SERVER;
  if (proxyServer) args.push(`--proxy-server=${proxyServer}`);
  return puppeteer.launch({
    headless: process.env.PUPPETEER_HEADLESS !== "false",
    args,
  });
}

export async function authenticateProxy(page: Page): Promise<void> {
  const username = process.env.BRIGHTDATA_PROXY_USERNAME;
  const password = process.env.BRIGHTDATA_PROXY_PASSWORD;
  if (username && password) {
    await page.authenticate({ username, password });
  }
}
