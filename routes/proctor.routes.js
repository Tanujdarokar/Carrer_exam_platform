const express = require('express');
const router = express.Router();
const proctorController = require('../controllers/proctor.controller');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.post('/report-incident', proctorController.reportIncident);

module.exports = router;

