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
  // 169.254.0.0/16 (link-local, incl. cloud metadata),
  // 100.64.0.0/10 (shared by internet providers and some clouds),
  // 0.0.0.0/8 ("this host": opens localhost on many systems)
  [0x00000000, 0x00ffffff],
  [0x0a000000, 0x0affffff],
  [0xac100000, 0xac1fffff],
  [0xc0a80000, 0xc0a8ffff],
  [0x7f000000, 0x7fffffff],
  [0xa9fe0000, 0xa9feffff],
  [0x64400000, 0x647fffff],
];

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255))
    return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

// An IPv6 address as its 8 numbers. The URL parser first gives every
// spelling the same short form, so "::127.0.0.1" becomes "::7f00:1".
function ipv6ToGroups(ip: string): number[] {
  const short = new URL(`http://[${ip.split("%")[0]}]/`).hostname.slice(1, -1);
  const [left, right] = short
    .split("::")
    .map((side) => (side ? side.split(":").map((group) => parseInt(group, 16)) : []));
  if (!right) return left;
  const zeros = new Array<number>(8 - left.length - right.length).fill(0);
  return [...left, ...zeros, ...right];
}

// The IPv4 address inside an IPv6 address, or null if there is none.
function embeddedIpv4(groups: number[]): number | null {
  const join = (high: number, low: number) => ((high << 16) | low) >>> 0;
  const prefix = groups.slice(0, 6).map((group) => group.toString(16)).join(":");
  // ::a.b.c.d (also covers :: and ::1), ::ffff:a.b.c.d, 64:ff9b::a.b.c.d
  if (["0:0:0:0:0:0", "0:0:0:0:0:ffff", "64:ff9b:0:0:0:0"].includes(prefix))
    return join(groups[6], groups[7]);
  // 2002::/16 (6to4) keeps the IPv4 address right after the first group.
  if (groups[0] === 0x2002) return join(groups[1], groups[2]);
  return null;
}

function isPrivateIp(ip: string): boolean {
  let ipv4 = ipv4ToInt(ip);
  if (ipv4 === null) {
    const groups = ipv6ToGroups(ip);
    // fc00::/7: private networks. fe80::/10: this link only.
    // fec0::/10: the old form of private networks.
    if ((groups[0] & 0xfe00) === 0xfc00) return true;
    if ((groups[0] & 0xffc0) === 0xfe80) return true;
    if ((groups[0] & 0xffc0) === 0xfec0) return true;
    ipv4 = embeddedIpv4(groups);
  }
  if (ipv4 === null) return false;
  const address = ipv4;
  return PRIVATE_RANGES.some(([lo, hi]) => address >= lo && address <= hi);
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
