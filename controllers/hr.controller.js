const JobPost = require('../models/JobPost');
const Question = require('../models/Question');
const ExamAttempt = require('../models/ExamAttempt');
const User = require('../models/User');

exports.createJobPost = async (req, res, next) => {
  try {
    const { title, department, description, location, rounds } = req.body;

    const newJob = await JobPost.create({
      companyId: req.user.companyId || req.user._id, // Fallback to HR's id
      title,
      department,
      description,
      location: location || 'Remote',
      rounds: rounds || [
        {
          roundNumber: 1,
          roundType: 'ASSIGNMENT',
          title: 'Round 1: MCQ & Coding Assessment',
          cutoffScore: 60,
          durationMinutes: 60,
          isProctoringEnabled: true
        },
        {
          roundNumber: 2,
          roundType: 'TECHNICAL_INTERVIEW',
          title: 'Round 2: Technical Interview & Live Proctoring',
          cutoffScore: 70,
          durationMinutes: 45,
          isProctoringEnabled: true
        },
        {
          roundNumber: 3,
          roundType: 'HR_FINAL',
          title: 'Round 3: Final HR & Managerial Round',
          cutoffScore: 60,
          durationMinutes: 30,
          isProctoringEnabled: false
        }
      ],
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully.',
      data: newJob
    });
  } catch (error) {
    next(error);
  }
};

exports.addQuestion = async (req, res, next) => {
  try {
    const { type, title, prompt, category, difficulty, points, mcqOptions, codingConfig, rubricGuidelines, jobPostId, roundNumber } = req.body;

    const question = await Question.create({
      companyId: req.user.companyId || req.user._id,
      type,
      title,
      prompt,
      category: category || 'General',
      difficulty: difficulty || 'MEDIUM',
      points: points || 10,
      mcqOptions,
      codingConfig,
      rubricGuidelines
    });

    // Optionally associate with job round
    if (jobPostId && roundNumber) {
      const job = await JobPost.findById(jobPostId);
      if (job) {
        const round = job.rounds.find(r => r.roundNumber === Number(roundNumber));
        if (round) {
          round.questionIds.push(question._id);
          await job.save();
        }
      }
    }

    res.status(201).json({
      success: true,
      data: question
    });
  } catch (error) {
    next(error);
  }
};

exports.getCandidatesPipeline = async (req, res, next) => {
  try {
    const attempts = await ExamAttempt.find()
      .populate('candidateId', 'name email faceEnrollment phoneNumber')
      .populate('jobPostId', 'title department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: attempts
    });
  } catch (error) {
    next(error);
  }
};

exports.getCandidateAttemptReport = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const attempt = await ExamAttempt.findById(attemptId)
      .populate('candidateId', 'name email faceEnrollment')
      .populate('jobPostId', 'title rounds')
      .populate('answers.questionId');

    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }

    res.status(200).json({
      success: true,
      data: attempt
    });
  } catch (error) {
    next(error);
  }
};

exports.reviewProctoringIncident = async (req, res, next) => {
  try {
    const { attemptId, incidentId } = req.params;
    const { status, note } = req.body; // status: 'CONFIRMED' | 'DISMISSED'

    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }

    const incident = attempt.incidents.id(incidentId);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found.' });
    }

    incident.reviewed = {
      status,
      reviewedBy: req.user._id,
      note: note || ''
    };

    // If dismissed, restore integrity points
    if (status === 'DISMISSED') {
      attempt.proctoringIntegrityScore = Math.min(100, attempt.proctoringIntegrityScore + 10);
    }

    await attempt.save();

    res.status(200).json({
      success: true,
      message: `Incident marked as ${status}.`,
      data: attempt
    });
  } catch (error) {
    next(error);
  }
};

exports.submitInterviewScorecard = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { codeQualityScore, problemSolvingScore, communicationScore, recommendation, notes } = req.body;

    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }

    attempt.interviewerScorecard = {
      evaluatorId: req.user._id,
      codeQualityScore,
      problemSolvingScore,
      communicationScore,
      recommendation,
      notes
    };

    // If candidate scored well in interview, update overall score
    const avgScore = ((codeQualityScore + problemSolvingScore + communicationScore) / 30) * 100;
    attempt.totalScore = Math.round(avgScore);
    attempt.status = 'EVALUATED';
    await attempt.save();

    res.status(200).json({
      success: true,
      message: 'Interview scorecard saved.',
      data: attempt
    });
  } catch (error) {
    next(error);
  }
};

exports.updateFinalDecision = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { decision, remarks } = req.body; // 'SHORTLISTED', 'REJECTED', 'SELECTED'

    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }

    attempt.finalDecision = {
      decision,
      remarks: remarks || '',
      decidedBy: req.user._id
    };

    await attempt.save();

    res.status(200).json({
      success: true,
      message: `Candidate final round status updated to ${decision}.`,
      data: attempt
    });
  } catch (error) {
    next(error);
  }
};

