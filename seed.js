require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Company = require('./models/Company');
const JobPost = require('./models/JobPost');
const Question = require('./models/Question');
const ExamAttempt = require('./models/ExamAttempt');

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/hireguard';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to database');

    // Clean existing
    await User.deleteMany({});
    await Company.deleteMany({});
    await JobPost.deleteMany({});
    await Question.deleteMany({});
    await ExamAttempt.deleteMany({});

    console.log('[Seed] Cleared existing data');

    // 1. Create Company
    const company = await Company.create({
      name: 'TechCorp Global',
      domain: 'techcorp.com',
      logoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?auto=format&fit=crop&w=200&q=80',
      industry: 'Software & Cloud Solutions'
    });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password@123', salt);

    // 2. Create Users
    const admin = await User.create({
      name: 'Platform Administrator',
      email: 'admin@hireguard.com',
      passwordHash,
      role: 'ADMIN'
    });

    const hr = await User.create({
      name: 'Priya Sharma (HR Lead)',
      email: 'hr@techcorp.com',
      passwordHash,
      role: 'COMPANY_HR',
      companyId: company._id
    });

    const candidate = await User.create({
      name: 'Alex Johnson',
      email: 'candidate@hireguard.com',
      passwordHash,
      role: 'CANDIDATE',
      phoneNumber: '+1-555-0199',
      faceEnrollment: {
        isEnrolled: true,
        enrolledAt: new Date(),
        referencePhotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        livenessScore: 0.98
      }
    });

    // 3. Create Questions
    const q1 = await Question.create({
      companyId: company._id,
      type: 'MCQ',
      title: 'Flutter State Management',
      prompt: 'Which Riverpod provider type is recommended for managing asynchronous states with explicit loading, error, and data states?',
      category: 'Mobile Architecture',
      difficulty: 'MEDIUM',
      points: 10,
      negativeMarks: 2,
      mcqOptions: [
        { text: 'StateProvider', isCorrect: false },
        { text: 'AsyncNotifierProvider', isCorrect: true },
        { text: 'ChangeNotifierProvider', isCorrect: false },
        { text: 'StreamProvider', isCorrect: false }
      ]
    });

    const q2 = await Question.create({
      companyId: company._id,
      type: 'MCQ',
      title: 'Computer Vision Head Pose',
      prompt: 'In 3D head pose estimation using OpenCV, which algorithm estimates the object pose relative to the camera given 3D-to-2D point correspondences?',
      category: 'AI & Vision',
      difficulty: 'MEDIUM',
      points: 10,
      negativeMarks: 2,
      mcqOptions: [
        { text: 'Perspective-n-Point (SolvePnP)', isCorrect: true },
        { text: 'Haar Cascade Classifier', isCorrect: false },
        { text: 'K-Nearest Neighbors (KNN)', isCorrect: false },
        { text: 'Lucas-Kanade Optical Flow', isCorrect: false }
      ]
    });

    const q3 = await Question.create({
      companyId: company._id,
      type: 'CODING',
      title: 'Two Sum Problem',
      prompt: 'Write a function two_sum(nums, target) that returns the 0-based indices of the two numbers in nums that sum to target.',
      category: 'Algorithms',
      difficulty: 'EASY',
      points: 30,
      codingConfig: {
        allowedLanguages: ['python', 'javascript'],
        starterCode: [
          { language: 'python', code: 'def two_sum(nums, target):\n    # Return indices [i, j]\n    pass' }
        ],
        testCases: [
          { input: '[2, 7, 11, 15], 9', expectedOutput: '[0, 1]', isHidden: false },
          { input: '[3, 2, 4], 6', expectedOutput: '[1, 2]', isHidden: true }
        ]
      }
    });

    const q4 = await Question.create({
      companyId: company._id,
      type: 'SUBJECTIVE',
      title: 'System Design: Low-Latency Proctoring',
      prompt: 'Explain how you would design an anti-cheating mobile proctoring pipeline that processes 1 frame per second without draining the mobile device battery or saturating cellular bandwidth.',
      category: 'System Design',
      difficulty: 'HARD',
      points: 30,
      rubricGuidelines: 'Evaluate edge sampling rate, JPEG compression at 65% quality, isolate threading, and WebRTC streaming vs REST chunks.'
    });

    // 4. Create Job Posting with 3 Rounds
    const job = await JobPost.create({
      companyId: company._id,
      title: 'Senior Mobile & AI Systems Engineer',
      department: 'Core Product Engineering',
      description: 'Design and scale our next-generation hiring and exam integrity platform across iOS, Android, and distributed cloud microservices.',
      location: 'Remote / Hybrid (Indore / Bangalore)',
      salaryRange: '$90,000 - $130,000',
      rounds: [
        {
          roundNumber: 1,
          roundType: 'ASSIGNMENT',
          title: 'Round 1: MCQ & Coding Assessment',
          description: 'Timed technical test with live AI presence and head-pose proctoring.',
          cutoffScore: 65,
          durationMinutes: 60,
          isProctoringEnabled: true,
          questionIds: [q1._id, q2._id, q3._id, q4._id]
        },
        {
          roundNumber: 2,
          roundType: 'TECHNICAL_INTERVIEW',
          title: 'Round 2: Technical Interview & Live Proctoring',
          description: '1-on-1 video discussion with technical panel with continuous face verification.',
          cutoffScore: 70,
          durationMinutes: 45,
          isProctoringEnabled: true
        },
        {
          roundNumber: 3,
          roundType: 'HR_FINAL',
          title: 'Round 3: Final HR & Managerial Round',
          description: 'Cultural alignment, compensation discussion, and hiring committee sign-off.',
          cutoffScore: 60,
          durationMinutes: 30,
          isProctoringEnabled: false
        }
      ],
      createdBy: hr._id
    });

    // 5. Create a sample completed attempt for Alex with realistic proctoring incident log
    const sampleAttempt = await ExamAttempt.create({
      candidateId: candidate._id,
      jobPostId: job._id,
      roundNumber: 1,
      status: 'SUBMITTED',
      startedAt: new Date(Date.now() - 3600000),
      submittedAt: new Date(),
      totalScore: 78,
      maxScore: 100,
      proctoringIntegrityScore: 85,
      answers: [
        {
          questionId: q1._id,
          selectedOptionIndex: 1,
          awardedScore: 10,
          isEvaluated: true
        },
        {
          questionId: q2._id,
          selectedOptionIndex: 0,
          awardedScore: 10,
          isEvaluated: true
        },
        {
          questionId: q3._id,
          codeSolution: {
            language: 'python',
            sourceCode: 'def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []'
          },
          awardedScore: 28,
          isEvaluated: true
        },
        {
          questionId: q4._id,
          subjectiveResponse: 'We sample camera frames at 1 FPS using an isolate, resize to 640x480, and compress with JPEG quality 65. This limits network overhead to <35KB/sec.',
          awardedScore: 30,
          isEvaluated: true
        }
      ],
      incidents: [
        {
          timestamp: new Date(Date.now() - 1800000),
          incidentType: 'HEAD_TURNED_AWAY',
          severity: 'MEDIUM',
          confidenceScore: 0.92,
          screenshotUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
          details: 'Yaw angle reached 34.2 degrees for 3.1 seconds.',
          reviewed: {
            status: 'PENDING'
          }
        },
        {
          timestamp: new Date(Date.now() - 900000),
          incidentType: 'APP_BACKGROUNDED',
          severity: 'HIGH',
          confidenceScore: 1.0,
          details: 'Application moved to background for 4200ms.',
          reviewed: {
            status: 'PENDING'
          }
        }
      ],
      interviewerScorecard: {
        evaluatorId: hr._id,
        codeQualityScore: 8,
        problemSolvingScore: 9,
        communicationScore: 8,
        recommendation: 'HIRE',
        notes: 'Strong problem-solving skills; fast two_sum hashmap solution.'
      },
      finalDecision: {
        decision: 'SHORTLISTED',
        remarks: 'Cleared assignment round with 78% score and high integrity rating.'
      }
    });

    console.log('[Seed] Database successfully populated!');
    console.log('----------------------------------------------------');
    console.log('Admin Login:      admin@hireguard.com     / Password@123');
    console.log('HR Manager Login: hr@techcorp.com         / Password@123');
    console.log('Candidate Login:  candidate@hireguard.com  / Password@123');
    console.log('Job Posting ID:  ', job._id.toString());
    console.log('Sample Attempt ID:', sampleAttempt._id.toString());
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]', error);
    process.exit(1);
  }
}

seedDatabase();

