import dns from "node:dns/promises";
import net from "node:net";

function isPrivateAddress(address: string) {
  if (net.isIPv4(address)) {
    const parts = address.split(".").map(Number);
    return parts[0] === 10 || parts[0] === 127 || (parts[0] === 169 && parts[1] === 254) || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168) || parts[0] === 0;
  }
  const normalized = address.toLowerCase();
  return normalized === "::1" || normalized.startsWith("fc") || normalized.startsWith("fd") || normalized.startsWith("fe8") || normalized.startsWith("fe9") || normalized.startsWith("fea") || normalized.startsWith("feb") || normalized === "::";
}

export async function validatePublicHttpUrl(rawUrl: string) {
  let parsed: URL;
  try { parsed = new URL(rawUrl); } catch { return { valid: false, error: "Enter a valid URL." }; }
  if (!["http:", "https:"].includes(parsed.protocol)) return { valid: false, error: "Only HTTP and HTTPS URLs are supported." };
  if (parsed.username || parsed.password) return { valid: false, error: "URLs containing credentials are not supported." };
  const hostname = parsed.hostname.toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "metadata.google.internal") return { valid: false, error: "Local and metadata addresses are not allowed." };
  if (net.isIP(hostname) && isPrivateAddress(hostname)) return { valid: false, error: "Private network addresses are not allowed." };
  const addresses = await dns.lookup(hostname, { all: true });
  if (!addresses.length) return { valid: false, error: "The hostname could not be resolved." };
  if (addresses.some(({ address }) => isPrivateAddress(address))) return { valid: false, error: "The hostname resolves to a private address." };
  return { valid: true, url: parsed.toString(), hostname };
}
