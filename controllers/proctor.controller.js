const ExamAttempt = require('../models/ExamAttempt');

exports.reportIncident = async (req, res, next) => {
  try {
    const { attemptId, incidentType, severity, confidenceScore, screenshotUrl, details } = req.body;

    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Exam attempt not found.' });
    }

    const incident = {
      timestamp: new Date(),
      incidentType,
      severity: severity || 'MEDIUM',
      confidenceScore: confidenceScore || 0.9,
      screenshotUrl: screenshotUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
      details: details || `Automatic trigger: ${incidentType}`
    };

    attempt.incidents.push(incident);

    // Degrade integrity score based on violation severity
    let penalty = 5;
    if (severity === 'HIGH') penalty = 15;
    if (severity === 'CRITICAL') penalty = 30;

    attempt.proctoringIntegrityScore = Math.max(0, attempt.proctoringIntegrityScore - penalty);

    // If integrity score critically low, flag or auto-terminate
    if (attempt.proctoringIntegrityScore < 40) {
      // Flag for immediate review
    }

    await attempt.save();

    res.status(200).json({
      success: true,
      data: {
        incident,
        newIntegrityScore: attempt.proctoringIntegrityScore
      }
    });
  } catch (error) {
    next(error);
  }
};

