import "server-only";
import dns from "node:dns/promises";
import net from "node:net";

// SSRF guard for URLs the workflow navigates to.
// The tutorial has no such guard (it navigates to any URL the user
// types). This is a security addition for the ZIP: private/loopback/
// link-local targets are blocked unless ALLOW_PRIVATE_URLS=true (dev
// only — the integration test uses a local fixture site).

const PRIVATE_RANGES: Array<[number, number]> = [
  // 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8,
  // 169.254.0.0/16 (link-local, incl. cloud metadata), ::1, fe80::/10
  [0x0a000000, 0x0affffff],
  [0xac100000, 0xac1fffff],
  [0xc0a80000, 0xc0a8ffff],
  [0x7f000000, 0x7fffffff],
  [0xa9fe0000, 0xa9feffff],
];

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255))
    return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function isPrivateIp(ip: string): boolean {
  if (ip === "::1" || ip.toLowerCase().startsWith("fe80:")) return true;
  const n = ipv4ToInt(ip);
  if (n === null) return false;
  return PRIVATE_RANGES.some(([lo, hi]) => n >= lo && n <= hi);
}

export async function assertPublicUrl(rawUrl: string): Promise<void> {
  if (process.env.ALLOW_PRIVATE_URLS === "true") return;
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Only http(s) URLs are allowed: ${rawUrl}`);
  }
  const host = url.hostname;
  if (host === "localhost" || host.endsWith(".localhost")) {
    throw new Error(`Private URL blocked: ${rawUrl}`);
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error(`Private URL blocked: ${rawUrl}`);
    }
    return;
  }
  try {
    const addrs = await dns.lookup(host, { all: true });
    for (const a of addrs) {
      if (isPrivateIp(a.address)) {
        throw new Error(`URL resolves to a private address: ${rawUrl}`);
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("URL resolves")) throw err;
    // DNS failure: let the browser surface the navigation error.
  }
}
