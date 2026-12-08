const mongoose = require('mongoose');

const gpsRecordSchema = new mongoose.Schema(
  {
    visitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Visit',
      required: true,
      unique: true,
      index: true,
    },
    trackingLinkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TrackingLink',
      required: true,
      index: true,
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    accuracy: {
      type: Number,
      required: true,
      min: 0,
    },
    lowAccuracyWarning: {
      type: Boolean,
      default: false,
    },
    timestamp: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('GPSRecord', gpsRecordSchema);
