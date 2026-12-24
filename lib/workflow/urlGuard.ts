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
  // 169.254.0.0/16 (link-local, incl. cloud metadata), ::1, fe80::/10,
  // 0.0.0.0/8 ("this host": opens localhost on many systems)
  [0x00000000, 0x00ffffff],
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

// An IPv4 address can be written inside IPv6: ::ffff:127.0.0.1, or
// ::ffff:7f00:1 after URL parsing. Returns the plain IPv4 form.
function unwrapMappedIpv4(ip: string): string {
  const dotted = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (dotted) return dotted[1];
  const hex = ip.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i);
  if (!hex) return ip;
  const high = parseInt(hex[1], 16);
  const low = parseInt(hex[2], 16);
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join(".");
}

function isPrivateIp(ip: string): boolean {
  if (ip === "::1" || ip === "::" || ip.toLowerCase().startsWith("fe80:"))
    return true;
  // fc00::/7: private IPv6 networks (addresses that start with fc or fd).
  if (/^f[cd][0-9a-f]{2}:/i.test(ip)) return true;
  const n = ipv4ToInt(unwrapMappedIpv4(ip));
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
  // The URL parser keeps the brackets of IPv6 addresses: "[::1]".
  const host = url.hostname.replace(/^\[|\]$/g, "");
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
