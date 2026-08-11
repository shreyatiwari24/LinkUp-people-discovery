const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.use(protect);

router.patch('/me', userController.updateUserProfile);
router.get('/search', userController.searchUsers);
router.get('/:id/mutual', userController.getMutualStats);
router.get('/:id', userController.getUserProfile);

module.exports = router;
