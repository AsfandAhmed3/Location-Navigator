const express = require('express');
const { body, param } = require('express-validator');
const {
  recordVisit,
  submitGpsConsent,
  getTrackOpenGraph,
} = require('../controllers/publicTrackController');
const { trackLimiter } = require('../middleware/security');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get(
  '/:uniqueId/og',
  [param('uniqueId').trim().isLength({ min: 4, max: 32 }).withMessage('Invalid tracking ID.')],
  handleValidationErrors,
  getTrackOpenGraph
);

router.post(
  '/:uniqueId/visit',
  trackLimiter,
  [param('uniqueId').trim().isLength({ min: 4, max: 32 }).withMessage('Invalid tracking ID.')],
  handleValidationErrors,
  recordVisit
);

router.post(
  '/:uniqueId/gps',
  trackLimiter,
  [
    param('uniqueId').trim().isLength({ min: 4, max: 32 }).withMessage('Invalid tracking ID.'),
    body('visitId').isMongoId().withMessage('Valid visitId is required.'),
    body('status')
      .isIn(['granted', 'denied', 'unavailable', 'timeout', 'unsupported', 'https_required'])
      .withMessage('Invalid GPS permission status.'),
  ],
  handleValidationErrors,
  submitGpsConsent
);

module.exports = router;
