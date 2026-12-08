const app = require('../src/app');
const { connectDB } = require('../src/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();

    // Handle WhatsApp/social crawler Open Graph rewrites from vercel.json
    const urlObj = new URL(req.url, 'http://localhost');
    const ogTrackId = urlObj.searchParams.get('__og_track');
    if (ogTrackId) {
      req.url = `/api/track/${encodeURIComponent(ogTrackId)}/og`;
    }

    return app(req, res);
  } catch (err) {
    console.error('[Vercel Serverless DB Error]', err.message);
    return res.status(503).json({
      message: 'Database connection unavailable. Check MONGODB_URI and Atlas Network Access (0.0.0.0/0).',
    });
  }
};
