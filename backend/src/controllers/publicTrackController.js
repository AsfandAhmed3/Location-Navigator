const fs = require('fs');
const path = require('path');
const TrackingLink = require('../models/TrackingLink');
const Visit = require('../models/Visit');
const GPSRecord = require('../models/GPSRecord');
const { extractClientIp, createVisitorIdentifier } = require('../services/ipDetection');
const { parseUserAgent } = require('../services/userAgentParser');
const { lookupIpIntelligence } = require('../services/ipIntelligence');

let cachedIndexHtml = null;
function getFrontendIndexHtml() {
  if (cachedIndexHtml) return cachedIndexHtml;
  const candidatePaths = [
    path.resolve(__dirname, '../../../frontend/dist/index.html'),
    path.resolve(process.cwd(), 'frontend/dist/index.html'),
  ];
  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      cachedIndexHtml = fs.readFileSync(p, 'utf8');
      return cachedIndexHtml;
    }
  }
  return null;
}

async function recordVisit(req, res, next) {
  try {
    const { uniqueId } = req.params;
    const link = await TrackingLink.findOne({ uniqueId });

    if (!link) {
      return res.status(404).json({
        active: false,
        message: 'This tracking session link does not exist or has expired.',
      });
    }

    if (link.status !== 'active') {
      return res.status(410).json({
        active: false,
        message: 'This tracking campaign is currently disabled by the administrator.',
      });
    }

    const { ipAddress, ipVersion, isPrivateIp } = extractClientIp(req);
    const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
    const intel = await lookupIpIntelligence(ipAddress);
    const visitorIdentifier = createVisitorIdentifier(ipAddress, uaInfo.userAgent);

    const visit = await Visit.create({
      trackingLinkId: link._id,
      uniqueSessionId: link.uniqueId,
      ipAddress,
      ipVersion,
      isPrivateIp,
      approximateLocation: intel.approximateLocation,
      isp: intel.isp,
      browser: uaInfo.browser,
      operatingSystem: uaInfo.operatingSystem,
      device: uaInfo.device,
      userAgent: uaInfo.userAgent,
      vpnStatus: intel.vpnStatus,
      proxyStatus: intel.proxyStatus,
      torStatus: intel.torStatus,
      hostingStatus: intel.hostingStatus,
      suspiciousIndicators: intel.suspiciousIndicators,
      gpsPermissionStatus: 'pending',
      visitorIdentifier,
    });

    return res.status(201).json({
      active: true,
      visitId: visit._id,
      uniqueSessionId: link.uniqueId,
      campaignName: link.campaignName,
    });
  } catch (err) {
    return next(err);
  }
}

async function submitGpsConsent(req, res, next) {
  try {
    const { uniqueId } = req.params;
    const { visitId, status, latitude, longitude, accuracy, timestamp } = req.body;

    const link = await TrackingLink.findOne({ uniqueId });
    if (!link || link.status !== 'active') {
      return res.status(404).json({ message: 'Tracking session is not active.' });
    }

    const visit = await Visit.findOne({ _id: visitId, trackingLinkId: link._id });
    if (!visit) {
      return res.status(404).json({ message: 'Visit record not found for this session.' });
    }

    visit.gpsPermissionStatus = status;
    await visit.save();

    if (status === 'granted') {
      const lat = Number(latitude);
      const lon = Number(longitude);
      const acc = Number(accuracy);
      const parsedTimestamp = timestamp ? new Date(timestamp) : new Date();

      if (
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90 ||
        !Number.isFinite(lon) ||
        lon < -180 ||
        lon > 180 ||
        !Number.isFinite(acc) ||
        acc < 0
      ) {
        return res.status(400).json({ message: 'Invalid GPS coordinates or accuracy.' });
      }

      const lowAccuracyWarning = acc > 100;

      await GPSRecord.findOneAndUpdate(
        { visitId: visit._id },
        {
          visitId: visit._id,
          trackingLinkId: link._id,
          latitude: lat,
          longitude: lon,
          accuracy: acc,
          lowAccuracyWarning,
          timestamp: Number.isNaN(parsedTimestamp.getTime()) ? new Date() : parsedTimestamp,
        },
        { upsert: true, new: true, runValidators: true }
      );

      return res.json({
        message: 'GPS location recorded with explicit visitor consent.',
        status: 'granted',
        lowAccuracyWarning,
      });
    }

    // Never create a GPSRecord when permission is not granted
    return res.json({
      message: 'GPS permission status recorded without collecting coordinates.',
      status,
    });
  } catch (err) {
    return next(err);
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function getTrackOpenGraph(req, res, next) {
  try {
    const { uniqueId } = req.params;
    const link = await TrackingLink.findOne({ uniqueId }).lean();

    const title =
      link && link.status === 'active' ? escapeHtml(link.campaignName) : 'PulseClip';
    const description =
      link && link.status === 'active' && link.description
        ? escapeHtml(link.description)
        : 'Watch short videos on PulseClip';

    const ogTags = `
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="video.other" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=30');

    const indexHtml = getFrontendIndexHtml();
    if (indexHtml) {
      const injected = indexHtml.replace(/<title>.*?<\/title>/i, ogTags);
      return res.send(injected);
    }

    return res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />${ogTags}
</head>
<body></body>
</html>`);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  recordVisit,
  submitGpsConsent,
  getTrackOpenGraph,
};
