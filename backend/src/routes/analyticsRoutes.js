const express = require('express');
const {
  getOverview,
  getCharts,
  listVisits,
  getVisitById,
  listGpsRecords,
  deleteVisit,
  purgeOldData,
  getSettingsInfo,
} = require('../controllers/analyticsController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/analytics/overview', getOverview);
router.get('/analytics/charts', getCharts);
router.get('/visits', listVisits);
router.get('/visits/:id', getVisitById);
router.delete('/visits/:id', deleteVisit);
router.post('/data/purge', purgeOldData);
router.get('/gps-records', listGpsRecords);
router.get('/settings', getSettingsInfo);

module.exports = router;
