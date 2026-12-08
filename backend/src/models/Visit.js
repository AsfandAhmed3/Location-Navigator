const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema(
  {
    trackingLinkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TrackingLink',
      required: true,
      index: true,
    },
    uniqueSessionId: {
      type: String,
      required: true,
      index: true,
    },
    ipAddress: {
      type: String,
      required: true,
      index: true,
    },
    ipVersion: {
      type: String,
      enum: ['IPv4', 'IPv6', 'Unknown'],
      default: 'Unknown',
    },
    isPrivateIp: {
      type: Boolean,
      default: false,
    },
    approximateLocation: {
      country: { type: String, default: 'Unknown' },
      countryCode: { type: String, default: 'XX' },
      region: { type: String, default: 'Unknown' },
      city: { type: String, default: 'Unknown' },
      postalCode: { type: String, default: '' },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      timezone: { type: String, default: 'Unknown' },
      source: { type: String, default: 'IP-derived approximate location' },
    },
    isp: {
      ispName: { type: String, default: 'Unknown' },
      organization: { type: String, default: 'Unknown' },
      asn: { type: String, default: 'Unknown' },
      networkType: { type: String, default: 'Unknown' },
      hostingProvider: { type: String, default: 'Unknown' },
      provider: { type: String, default: 'ipinfo' },
    },
    browser: {
      type: String,
      default: 'Unknown',
    },
    operatingSystem: {
      type: String,
      default: 'Unknown',
    },
    device: {
      type: String,
      default: 'Unknown',
    },
    userAgent: {
      type: String,
      default: '',
    },
    vpnStatus: {
      type: String,
      enum: ['Detected', 'Not detected', 'Unknown'],
      default: 'Unknown',
    },
    proxyStatus: {
      type: String,
      enum: ['Detected', 'Not detected', 'Unknown'],
      default: 'Unknown',
    },
    torStatus: {
      type: String,
      enum: ['Detected', 'Not detected', 'Unknown'],
      default: 'Unknown',
    },
    hostingStatus: {
      type: String,
      enum: ['Detected', 'Not detected', 'Unknown'],
      default: 'Unknown',
    },
    suspiciousIndicators: {
      type: [String],
      default: [],
    },
    gpsPermissionStatus: {
      type: String,
      enum: [
        'pending',
        'granted',
        'denied',
        'unavailable',
        'timeout',
        'unsupported',
        'https_required',
      ],
      default: 'pending',
      index: true,
    },
    visitorIdentifier: {
      type: String,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

visitSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Visit', visitSchema);
