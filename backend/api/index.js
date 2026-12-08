const app = require('../src/app');
const { connectDB } = require('../src/config/db');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel Serverless DB Error]', err.message);
    return res.status(503).json({
      message: 'Database connection unavailable. Check MONGODB_URI and Atlas Network Access (0.0.0.0/0).',
    });
  }
};
