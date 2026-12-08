const express = require('express');
const { body } = require('express-validator');
const {
  createTrackingLink,
  listTrackingLinks,
  getTrackingLinkDetails,
  updateTrackingLinkStatus,
  deleteTrackingLink,
} = require('../controllers/trackingLinkController');
const { requireAuth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.post(
  '/',
  [
    body('campaignName')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Campaign name must be between 2 and 120 characters.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Description must be under 300 characters.'),
  ],
  handleValidationErrors,
  createTrackingLink
);

router.get('/', listTrackingLinks);
router.get('/:id', getTrackingLinkDetails);

router.patch(
  '/:id/status',
  [
    body('status')
      .isIn(['active', 'disabled'])
      .withMessage('Status must be either active or disabled.'),
  ],
  handleValidationErrors,
  updateTrackingLinkStatus
);

router.delete('/:id', deleteTrackingLink);

module.exports = router;
