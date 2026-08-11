const express = require('express');
const connectionController = require('../controllers/connectionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All connection routes require authentication
router.use(protect);

router.get('/', connectionController.getConnections);
router.get('/requests', connectionController.getReceivedRequests);
router.get('/sent', connectionController.getSentRequests);
router.get('/distance/:userId', connectionController.getConnectionDistance);

router.post('/:userId', connectionController.sendRequest);
router.patch('/:id/accept', connectionController.acceptRequest);
router.patch('/:id/reject', connectionController.rejectRequest);
router.delete('/:id', connectionController.removeConnection);

module.exports = router;
