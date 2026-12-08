const net = require('net');
const crypto = require('crypto');

/**
 * Normalizes an IP address by stripping IPv4-mapped IPv6 prefixes (::ffff:)
 * and handling IPv6 zone indices if present.
 */
function normalizeIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') return '0.0.0.0';
  let ip = rawIp.trim();

  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }

  // Strip IPv6 zone ID (e.g., fe80::1%eth0)
  const zoneIndex = ip.indexOf('%');
  if (zoneIndex !== -1) {
    ip = ip.slice(0, zoneIndex);
  }

  return ip;
}

/**
 * Determines whether an IP is IPv4 or IPv6.
 */
function getIpVersion(ip) {
  const version = net.isIP(ip);
  if (version === 4) return 'IPv4';
  if (version === 6) return 'IPv6';
  return 'Unknown';
}

/**
 * Checks if an IP address is loopback, private, or link-local.
 */
function isPrivateOrLoopback(ip) {
  if (!ip) return true;
  if (ip === '::1' || ip === '127.0.0.1' || ip === '0.0.0.0') return true;

  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    return false;
  }

  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::1') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // Unique local
    if (lower.startsWith('fe80')) return true; // Link-local
    return false;
  }

  return true;
}

/**
 * Extracts the client IP securely from Express req.ip (configured via trust proxy).
 * Never trusts arbitrary unverified forwarded headers directly.
 */
function extractClientIp(req) {
  const rawIp = req.ip || req.socket?.remoteAddress || '0.0.0.0';
  const ipAddress = normalizeIp(rawIp);
  const ipVersion = getIpVersion(ipAddress);
  const isPrivateIp = isPrivateOrLoopback(ipAddress);

  return {
    ipAddress,
    ipVersion,
    isPrivateIp,
  };
}

/**
 * Derives an approximate, non-persistent visitor identifier hash from IP + User-Agent.
 * Note: IP addresses and User-Agents do not uniquely identify individuals or devices.
 */
function createVisitorIdentifier(ipAddress, userAgent) {
  return crypto
    .createHash('sha256')
    .update(`${ipAddress || ''}|${userAgent || ''}`)
    .digest('hex')
    .slice(0, 24);
}

module.exports = {
  normalizeIp,
  getIpVersion,
  isPrivateOrLoopback,
  extractClientIp,
  createVisitorIdentifier,
};
