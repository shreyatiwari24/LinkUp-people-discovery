const express = require('express');
const recommendationController = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', recommendationController.getRecommendations);
router.delete('/not-interested/all', recommendationController.resetAllNotInterested);
router.post('/:userId/not-interested', recommendationController.markNotInterested);
router.delete('/:userId/not-interested', recommendationController.resetNotInterested);

module.exports = router;
