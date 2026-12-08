const env = require('../config/env');
const { isPrivateOrLoopback } = require('./ipDetection');

function toTriState(val) {
  if (val === true) return 'Detected';
  if (val === false) return 'Not detected';
  return 'Unknown';
}

function parseCoordinates(locString) {
  if (!locString || typeof locString !== 'string') return { latitude: null, longitude: null };
  const [latStr, lonStr] = locString.split(',');
  const latitude = Number(latStr);
  const longitude = Number(lonStr);
  if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
    return { latitude, longitude };
  }
  return { latitude: null, longitude: null };
}

function parseOrgString(orgStr = '') {
  if (!orgStr) return { asn: 'Unknown', organization: 'Unknown' };
  const match = orgStr.match(/^(AS\d+)\s+(.*)$/i);
  if (match) {
    return { asn: match[1].toUpperCase(), organization: match[2].trim() || 'Unknown' };
  }
  return { asn: 'Unknown', organization: orgStr };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4000) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${url}`);
  }
  return response.json();
}

/**
 * Queries IPinfo and optional VPN/Proxy intelligence APIs.
 * Never claims 100% accuracy for IP geolocation or VPN/Proxy detection.
 */
async function lookupIpIntelligence(ipAddress) {
  const baseResult = {
    approximateLocation: {
      country: 'Unknown',
      countryCode: 'XX',
      region: 'Unknown',
      city: 'Unknown',
      postalCode: '',
      latitude: null,
      longitude: null,
      timezone: 'Unknown',
      source: 'IP-derived approximate location',
    },
    isp: {
      ispName: 'Unknown',
      organization: 'Unknown',
      asn: 'Unknown',
      networkType: 'Unknown',
      hostingProvider: 'Unknown',
      provider: 'ipinfo',
    },
    vpnStatus: 'Unknown',
    proxyStatus: 'Unknown',
    torStatus: 'Unknown',
    hostingStatus: 'Unknown',
    suspiciousIndicators: [],
  };

  if (isPrivateOrLoopback(ipAddress)) {
    baseResult.approximateLocation.country = 'Local Network';
    baseResult.approximateLocation.region = 'Loopback / Private';
    baseResult.approximateLocation.city = 'Localhost';
    baseResult.isp.ispName = 'Local / Private Network';
    baseResult.isp.organization = 'RFC1918 / Loopback';
    baseResult.isp.networkType = 'Private';
    baseResult.vpnStatus = 'Not detected';
    baseResult.proxyStatus = 'Not detected';
    baseResult.torStatus = 'Not detected';
    baseResult.hostingStatus = 'Not detected';
    return baseResult;
  }

  // 1. Query IPinfo
  try {
    const tokenQuery = env.ipinfoToken ? `?token=${encodeURIComponent(env.ipinfoToken)}` : '';
    const ipinfo = await fetchJsonWithTimeout(
      `https://ipinfo.io/${encodeURIComponent(ipAddress)}/json${tokenQuery}`
    );

    const coords = parseCoordinates(ipinfo.loc);
    const parsedOrg = parseOrgString(ipinfo.org);

    baseResult.approximateLocation = {
      country: ipinfo.country || 'Unknown',
      countryCode: ipinfo.country || 'XX',
      region: ipinfo.region || 'Unknown',
      city: ipinfo.city || 'Unknown',
      postalCode: ipinfo.postal || '',
      latitude: coords.latitude,
      longitude: coords.longitude,
      timezone: ipinfo.timezone || 'Unknown',
      source: 'IP-derived approximate location',
    };

    baseResult.isp = {
      ispName: ipinfo.asn?.name || parsedOrg.organization,
      organization: parsedOrg.organization,
      asn: ipinfo.asn?.asn || parsedOrg.asn,
      networkType: ipinfo.asn?.type || 'Unknown',
      hostingProvider:
        ipinfo.asn?.type === 'hosting' ? parsedOrg.organization : 'None identified',
      provider: 'ipinfo.io',
    };

    if (ipinfo.privacy) {
      baseResult.vpnStatus = toTriState(ipinfo.privacy.vpn);
      baseResult.proxyStatus = toTriState(ipinfo.privacy.proxy);
      baseResult.torStatus = toTriState(ipinfo.privacy.tor);
      baseResult.hostingStatus = toTriState(ipinfo.privacy.hosting);
    }
  } catch (err) {
    // Fallback to ipwho.is if IPinfo fails or is rate-limited
    try {
      const ipwho = await fetchJsonWithTimeout(`https://ipwho.is/${encodeURIComponent(ipAddress)}`);
      if (ipwho.success !== false) {
        baseResult.approximateLocation = {
          country: ipwho.country || 'Unknown',
          countryCode: ipwho.country_code || 'XX',
          region: ipwho.region || 'Unknown',
          city: ipwho.city || 'Unknown',
          postalCode: ipwho.postal || '',
          latitude: Number.isFinite(ipwho.latitude) ? ipwho.latitude : null,
          longitude: Number.isFinite(ipwho.longitude) ? ipwho.longitude : null,
          timezone: ipwho.timezone?.id || 'Unknown',
          source: 'IP-derived approximate location',
        };
        baseResult.isp = {
          ispName: ipwho.connection?.isp || 'Unknown',
          organization: ipwho.connection?.org || ipwho.connection?.isp || 'Unknown',
          asn: ipwho.connection?.asn ? `AS${ipwho.connection.asn}` : 'Unknown',
          networkType: ipwho.connection?.type || 'Unknown',
          hostingProvider: 'Unknown',
          provider: 'ipwho.is',
        };
      }
    } catch {
      // Keep baseResult defaults
    }
  }

  // 2. Query VPNapi.io if key is configured and privacy fields are still Unknown
  if (env.vpnapiKey && baseResult.vpnStatus === 'Unknown') {
    try {
      const vpnData = await fetchJsonWithTimeout(
        `https://vpnapi.io/api/${encodeURIComponent(ipAddress)}?key=${encodeURIComponent(env.vpnapiKey)}`
      );
      if (vpnData.security) {
        baseResult.vpnStatus = toTriState(vpnData.security.vpn);
        baseResult.proxyStatus = toTriState(vpnData.security.proxy);
        baseResult.torStatus = toTriState(vpnData.security.tor);
        baseResult.hostingStatus = toTriState(vpnData.security.relay);
      }
      if (vpnData.network) {
        if (baseResult.isp.asn === 'Unknown' && vpnData.network.autonomous_system_number) {
          baseResult.isp.asn = vpnData.network.autonomous_system_number;
        }
        if (
          baseResult.isp.organization === 'Unknown' &&
          vpnData.network.autonomous_system_organization
        ) {
          baseResult.isp.organization = vpnData.network.autonomous_system_organization;
        }
      }
    } catch {
      // Keep existing values
    }
  }

  // 3. Fallback proxy/hosting check via ip-api.com if still Unknown
  if (baseResult.proxyStatus === 'Unknown' || baseResult.hostingStatus === 'Unknown') {
    try {
      const ipApi = await fetchJsonWithTimeout(
        `http://ip-api.com/json/${encodeURIComponent(ipAddress)}?fields=status,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,as,proxy,hosting`
      );
      if (ipApi.status === 'success') {
        if (baseResult.approximateLocation.country === 'Unknown') {
          baseResult.approximateLocation = {
            country: ipApi.country || 'Unknown',
            countryCode: ipApi.countryCode || 'XX',
            region: ipApi.regionName || 'Unknown',
            city: ipApi.city || 'Unknown',
            postalCode: ipApi.zip || '',
            latitude: Number.isFinite(ipApi.lat) ? ipApi.lat : null,
            longitude: Number.isFinite(ipApi.lon) ? ipApi.lon : null,
            timezone: ipApi.timezone || 'Unknown',
            source: 'IP-derived approximate location',
          };
        }
        if (baseResult.isp.ispName === 'Unknown') {
          baseResult.isp.ispName = ipApi.isp || 'Unknown';
        }
        if (baseResult.isp.organization === 'Unknown') {
          baseResult.isp.organization = ipApi.org || ipApi.isp || 'Unknown';
        }
        if (baseResult.proxyStatus === 'Unknown') {
          baseResult.proxyStatus = toTriState(ipApi.proxy);
        }
        if (baseResult.hostingStatus === 'Unknown') {
          baseResult.hostingStatus = toTriState(ipApi.hosting);
          if (ipApi.hosting === true) {
            baseResult.isp.networkType = 'Hosting / Datacenter';
            baseResult.isp.hostingProvider = ipApi.org || ipApi.isp || 'Datacenter';
          }
        }
      }
    } catch {
      // Keep existing values
    }
  }

  // Build suspicious network indicators list
  const indicators = [];
  if (baseResult.vpnStatus === 'Detected') indicators.push('VPN endpoint detected');
  if (baseResult.proxyStatus === 'Detected') indicators.push('Open/anonymous proxy detected');
  if (baseResult.torStatus === 'Detected') indicators.push('Tor exit node detected');
  if (baseResult.hostingStatus === 'Detected') {
    indicators.push('Hosting / datacenter ASN detected');
  }

  const orgLower = (baseResult.isp.organization || '').toLowerCase();
  const datacenterKeywords = ['digitalocean', 'aws', 'amazon', 'google cloud', 'azure', 'linode', 'vultr', 'hetzner', 'ovh', 'cloudflare', 'mullvad', 'nordvpn', 'proton'];
  if (datacenterKeywords.some((kw) => orgLower.includes(kw))) {
    if (!indicators.includes('Hosting / datacenter ASN detected')) {
      indicators.push('Cloud / VPN-associated ASN keyword match');
    }
    if (baseResult.hostingStatus === 'Unknown') {
      baseResult.hostingStatus = 'Detected';
    }
  }

  baseResult.suspiciousIndicators = indicators;
  return baseResult;
}

module.exports = { lookupIpIntelligence };
