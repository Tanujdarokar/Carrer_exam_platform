const express = require('express');
const router = express.Router();
const hrController = require('../controllers/hr.controller');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);
router.use(authorizeRoles('COMPANY_HR', 'ADMIN', 'INTERVIEWER'));

router.post('/jobs', hrController.createJobPost);
router.post('/questions', hrController.addQuestion);
router.get('/pipeline', hrController.getCandidatesPipeline);
router.get('/attempts/:attemptId', hrController.getCandidateAttemptReport);
router.patch('/attempts/:attemptId/incidents/:incidentId', hrController.reviewProctoringIncident);
router.post('/attempts/:attemptId/scorecard', hrController.submitInterviewScorecard);
router.post('/attempts/:attemptId/decision', hrController.updateFinalDecision);

module.exports = router;

