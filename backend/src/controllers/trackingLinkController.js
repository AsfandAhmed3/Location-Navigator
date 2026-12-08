const crypto = require('crypto');
const TrackingLink = require('../models/TrackingLink');
const Visit = require('../models/Visit');
const GPSRecord = require('../models/GPSRecord');

function generateUniqueId() {
  return crypto.randomBytes(6).toString('base64url');
}

async function createTrackingLink(req, res, next) {
  try {
    const { campaignName, description } = req.body;

    let uniqueId = generateUniqueId();
    while (await TrackingLink.exists({ uniqueId })) {
      uniqueId = generateUniqueId();
    }

    const link = await TrackingLink.create({
      uniqueId,
      campaignName: campaignName.trim(),
      description: (description || '').trim(),
      status: 'active',
      createdBy: req.admin._id,
    });

    return res.status(201).json({
      message: 'Tracking link generated successfully.',
      link: {
        ...link.toObject(),
        totalVisits: 0,
        gpsGrantedCount: 0,
        lastVisitAt: null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listTrackingLinks(req, res, next) {
  try {
    const { search = '', status = 'all' } = req.query;
    const match = {};

    if (status === 'active' || status === 'disabled') {
      match.status = status;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      match.$or = [{ campaignName: regex }, { uniqueId: regex }, { description: regex }];
    }

    const links = await TrackingLink.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'visits',
          localField: '_id',
          foreignField: 'trackingLinkId',
          as: 'visits',
        },
      },
      {
        $addFields: {
          totalVisits: { $size: '$visits' },
          gpsGrantedCount: {
            $size: {
              $filter: {
                input: '$visits',
                as: 'v',
                cond: { $eq: ['$$v.gpsPermissionStatus', 'granted'] },
              },
            },
          },
          lastVisitAt: { $max: '$visits.createdAt' },
        },
      },
      {
        $project: {
          visits: 0,
        },
      },
    ]);

    return res.json({ links });
  } catch (err) {
    return next(err);
  }
}

async function getTrackingLinkDetails(req, res, next) {
  try {
    const link = await TrackingLink.findById(req.params.id);
    if (!link) {
      return res.status(404).json({ message: 'Tracking link not found.' });
    }

    const visits = await Visit.find({ trackingLinkId: link._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const visitIds = visits.map((v) => v._id);
    const gpsRecords = await GPSRecord.find({ visitId: { $in: visitIds } }).lean();
    const gpsMap = new Map(gpsRecords.map((g) => [g.visitId.toString(), g]));

    const enrichedVisits = visits.map((v) => ({
      ...v,
      gpsRecord: gpsMap.get(v._id.toString()) || null,
    }));

    return res.json({
      link,
      visits: enrichedVisits,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateTrackingLinkStatus(req, res, next) {
  try {
    const { status } = req.body;
    const link = await TrackingLink.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!link) {
      return res.status(404).json({ message: 'Tracking link not found.' });
    }

    return res.json({
      message: `Tracking link ${status === 'active' ? 'enabled' : 'disabled'}.`,
      link,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteTrackingLink(req, res, next) {
  try {
    const link = await TrackingLink.findById(req.params.id);
    if (!link) {
      return res.status(404).json({ message: 'Tracking link not found.' });
    }

    await GPSRecord.deleteMany({ trackingLinkId: link._id });
    await Visit.deleteMany({ trackingLinkId: link._id });
    await link.deleteOne();

    return res.json({ message: 'Tracking link and associated visit records deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTrackingLink,
  listTrackingLinks,
  getTrackingLinkDetails,
  updateTrackingLinkStatus,
  deleteTrackingLink,
};
