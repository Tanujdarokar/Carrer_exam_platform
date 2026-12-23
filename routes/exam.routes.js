const express = require('express');
const router = express.Router();
const examController = require('../controllers/exam.controller');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

router.post('/enroll-face', authorizeRoles('CANDIDATE'), examController.enrollFace);
router.get('/my-assignments', authorizeRoles('CANDIDATE'), examController.getMyAssignedExams);
router.post('/start', authorizeRoles('CANDIDATE'), examController.startExamAttempt);
router.post('/submit-answer', authorizeRoles('CANDIDATE'), examController.submitAnswer);
router.post('/execute-code', authorizeRoles('CANDIDATE'), examController.executeCodeSandbox);
router.post('/finish', authorizeRoles('CANDIDATE'), examController.finishExamAttempt);

module.exports = router;

