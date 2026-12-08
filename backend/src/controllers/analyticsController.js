const TrackingLink = require('../models/TrackingLink');
const Visit = require('../models/Visit');
const GPSRecord = require('../models/GPSRecord');
const env = require('../config/env');

async function getOverview(_req, res, next) {
  try {
    const [
      totalLinks,
      activeLinks,
      totalVisits,
      uniqueVisitorIds,
      gpsGranted,
      gpsDenied,
      vpnDetected,
      proxyDetected,
      torDetected,
      recentVisits,
    ] = await Promise.all([
      TrackingLink.countDocuments(),
      TrackingLink.countDocuments({ status: 'active' }),
      Visit.countDocuments(),
      Visit.distinct('visitorIdentifier'),
      Visit.countDocuments({ gpsPermissionStatus: 'granted' }),
      Visit.countDocuments({ gpsPermissionStatus: 'denied' }),
      Visit.countDocuments({ vpnStatus: 'Detected' }),
      Visit.countDocuments({ proxyStatus: 'Detected' }),
      Visit.countDocuments({ torStatus: 'Detected' }),
      Visit.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('trackingLinkId', 'campaignName uniqueId')
        .lean(),
    ]);

    const visitIds = recentVisits.map((v) => v._id);
    const gpsRecords = await GPSRecord.find({ visitId: { $in: visitIds } }).lean();
    const gpsMap = new Map(gpsRecords.map((g) => [g.visitId.toString(), g]));

    return res.json({
      stats: {
        totalLinks,
        activeLinks,
        totalVisits,
        approximateUniqueVisitors: uniqueVisitorIds.filter(Boolean).length,
        gpsGranted,
        gpsDenied,
        vpnDetected,
        proxyDetected,
        torDetected,
      },
      disclaimer:
        'Unique visitor counts are approximate estimates based on IP and User-Agent hashes. IP addresses do not reliably identify unique individuals or devices.',
      recentVisits: recentVisits.map((v) => ({
        ...v,
        gpsRecord: gpsMap.get(v._id.toString()) || null,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function getCharts(_req, res, next) {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      geographicDistribution,
      deviceDistribution,
      browserDistribution,
      timelineRaw,
      campaignPerformance,
    ] = await Promise.all([
      Visit.aggregate([
        {
          $group: {
            _id: { $ifNull: ['$approximateLocation.country', 'Unknown'] },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Visit.aggregate([
        { $group: { _id: { $ifNull: ['$device', 'Unknown'] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Visit.aggregate([
        { $group: { _id: { $ifNull: ['$browser', 'Unknown'] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Visit.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            visits: { $sum: 1 },
            gpsGranted: {
              $sum: { $cond: [{ $eq: ['$gpsPermissionStatus', 'granted'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Visit.aggregate([
        {
          $group: {
            _id: '$trackingLinkId',
            visits: { $sum: 1 },
            gpsGranted: {
              $sum: { $cond: [{ $eq: ['$gpsPermissionStatus', 'granted'] }, 1, 0] },
            },
          },
        },
        {
          $lookup: {
            from: 'trackinglinks',
            localField: '_id',
            foreignField: '_id',
            as: 'link',
          },
        },
        { $unwind: { path: '$link', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            campaignName: { $ifNull: ['$link.campaignName', 'Deleted Campaign'] },
            uniqueId: { $ifNull: ['$link.uniqueId', ''] },
            visits: 1,
            gpsGranted: 1,
          },
        },
        { $sort: { visits: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const timelineMap = new Map(timelineRaw.map((t) => [t._id, t]));
    const visitTimeline = [];
    for (let i = 0; i < 14; i += 1) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(fourteenDaysAgo.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const entry = timelineMap.get(key);
      visitTimeline.push({
        date: key,
        visits: entry ? entry.visits : 0,
        gpsGranted: entry ? entry.gpsGranted : 0,
      });
    }

    return res.json({
      geographicDistribution,
      deviceDistribution,
      browserDistribution,
      visitTimeline,
      campaignPerformance,
    });
  } catch (err) {
    return next(err);
  }
}

async function listVisits(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const {
      search = '',
      campaignId = '',
      gpsStatus = 'all',
      vpnStatus = 'all',
      device = 'all',
    } = req.query;

    const filter = {};
    if (campaignId) filter.trackingLinkId = campaignId;
    if (gpsStatus !== 'all') filter.gpsPermissionStatus = gpsStatus;
    if (vpnStatus !== 'all') filter.vpnStatus = vpnStatus;
    if (device !== 'all') filter.device = device;

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { ipAddress: regex },
        { 'approximateLocation.country': regex },
        { 'approximateLocation.city': regex },
        { 'isp.ispName': regex },
        { 'isp.organization': regex },
        { browser: regex },
        { operatingSystem: regex },
      ];
    }

    const [total, visits] = await Promise.all([
      Visit.countDocuments(filter),
      Visit.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('trackingLinkId', 'campaignName uniqueId status')
        .lean(),
    ]);

    const visitIds = visits.map((v) => v._id);
    const gpsRecords = await GPSRecord.find({ visitId: { $in: visitIds } }).lean();
    const gpsMap = new Map(gpsRecords.map((g) => [g.visitId.toString(), g]));

    return res.json({
      visits: visits.map((v) => ({
        ...v,
        gpsRecord: gpsMap.get(v._id.toString()) || null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getVisitById(req, res, next) {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate('trackingLinkId', 'campaignName uniqueId status')
      .lean();

    if (!visit) {
      return res.status(404).json({ message: 'Visit record not found.' });
    }

    const gpsRecord = await GPSRecord.findOne({ visitId: visit._id }).lean();
    return res.json({ visit: { ...visit, gpsRecord: gpsRecord || null } });
  } catch (err) {
    return next(err);
  }
}

async function listGpsRecords(_req, res, next) {
  try {
    const records = await GPSRecord.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate({
        path: 'visitId',
        select: 'ipAddress ipVersion approximateLocation browser operatingSystem device createdAt',
      })
      .populate('trackingLinkId', 'campaignName uniqueId')
      .lean();

    return res.json({ records });
  } catch (err) {
    return next(err);
  }
}

async function deleteVisit(req, res, next) {
  try {
    const visit = await Visit.findById(req.params.id);
    if (!visit) {
      return res.status(404).json({ message: 'Visit record not found.' });
    }
    await GPSRecord.deleteMany({ visitId: visit._id });
    await visit.deleteOne();
    return res.json({ message: 'Visit and associated GPS record deleted.' });
  } catch (err) {
    return next(err);
  }
}

async function purgeOldData(req, res, next) {
  try {
    const days = Math.max(0, Number(req.body.days ?? env.dataRetentionDays));
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const oldVisits = await Visit.find({ createdAt: { $lte: cutoff } }).select('_id').lean();
    const visitIds = oldVisits.map((v) => v._id);

    const gpsResult = await GPSRecord.deleteMany({ visitId: { $in: visitIds } });
    const visitResult = await Visit.deleteMany({ _id: { $in: visitIds } });

    return res.json({
      message: `Purged ${visitResult.deletedCount} visits and ${gpsResult.deletedCount} GPS records older than ${days} days.`,
      deletedVisits: visitResult.deletedCount,
      deletedGpsRecords: gpsResult.deletedCount,
    });
  } catch (err) {
    return next(err);
  }
}

function getSettingsInfo(req, res) {
  return res.json({
    admin: req.admin.toSafeObject(),
    security: {
      helmetEnabled: true,
      rateLimitingEnabled: true,
      mongoSanitizationEnabled: true,
      trustProxyConfig: env.trustProxy,
      corsOrigins: env.corsOrigins,
      jwtExpiresIn: env.jwtExpiresIn,
      dataRetentionDays: env.dataRetentionDays,
    },
    integrations: {
      ipinfoConfigured: Boolean(env.ipinfoToken),
      vpnapiConfigured: Boolean(env.vpnapiKey),
      databaseMode: env.useInMemoryDb || !env.mongodbUri ? 'In-Memory (Dev)' : 'MongoDB URI',
    },
  });
}

module.exports = {
  getOverview,
  getCharts,
  listVisits,
  getVisitById,
  listGpsRecords,
  deleteVisit,
  purgeOldData,
  getSettingsInfo,
};
