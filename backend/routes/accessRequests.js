const express = require('express');
const router = express.Router();
const { createAccessRequest, getAllAccessRequests, getPendingCount, reviewAccessRequest, cancelRequest } = require('../controllers/accessRequestController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

router.use(protect);

router.post('/', createAccessRequest);
router.get('/', getAllAccessRequests);
router.delete('/:id', cancelRequest);

// Admin-only review endpoints
router.get('/pending/count', admin, getPendingCount);
router.put('/:id', admin, reviewAccessRequest);

module.exports = router;
