const ExamAttempt = require('../models/ExamAttempt');

function setupProctorSocketHub(io) {
  const proctorNamespace = io.of('/proctor-stream');

  proctorNamespace.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join room for a specific exam attempt
    socket.on('exam:join', ({ attemptId, role, candidateName }) => {
      const room = `attempt:${attemptId}`;
      socket.join(room);
      socket.attemptId = attemptId;
      socket.role = role || 'CANDIDATE';
      socket.candidateName = candidateName || 'Candidate';

      console.log(`[Socket.io] User ${socket.candidateName} (${socket.role}) joined ${room}`);

      // Notify HR proctors in this room
      socket.to(room).emit('proctor:candidate_online', {
        candidateName: socket.candidateName,
        joinedAt: new Date().toISOString()
      });
    });

    // Ingest 1 FPS compressed camera frame
    socket.on('proctor:frame_chunk', async (data) => {
      const { attemptId, frameBase64, timestamp } = data;
      const room = `attempt:${attemptId}`;

      // Analyze or simulate heuristic check
      // For real-time feedback, broadcast to proctors in room
      socket.to(room).emit('proctor:live_feed', {
        frameBase64,
        timestamp: timestamp || Date.now()
      });
    });

    // Client logs app lifecycle change (e.g. backgrounded or screenshot attempt)
    socket.on('exam:app_state', async ({ attemptId, state, durationMs }) => {
      const room = `attempt:${attemptId}`;
      console.warn(`[Socket Alert] App state changed for ${attemptId}: ${state}`);

      const alertPayload = {
        type: state === 'BACKGROUNDED' ? 'APP_BACKGROUNDED' : 'SCREEN_CAPTURE_ATTEMPT',
        severity: 'HIGH',
        message: `Candidate backgrounded the app or opened an overlay for ${Math.round((durationMs || 1000) / 1000)}s!`,
        timestamp: new Date().toISOString()
      };

      // Broadcast alert to HR proctors
      socket.to(room).emit('proctor:violation_alert', alertPayload);

      // Send warning prompt to candidate
      socket.emit('exam:warning', {
        message: 'Warning: Exiting the exam application is strictly forbidden and has been logged.',
        violationType: 'APP_BACKGROUNDED'
      });

      // Persist to attempt database
      try {
        const attempt = await ExamAttempt.findById(attemptId);
        if (attempt) {
          attempt.incidents.push({
            incidentType: 'APP_BACKGROUNDED',
            severity: 'HIGH',
            details: `Candidate switched away from exam app for ${durationMs || 1000}ms.`
          });
          attempt.proctoringIntegrityScore = Math.max(0, attempt.proctoringIntegrityScore - 15);
          await attempt.save();
        }
      } catch (err) {
        console.error('[Socket DB Error]', err.message);
      }
    });

    // HR triggers warning or termination
    socket.on('hr:send_warning', ({ attemptId, message }) => {
      proctorNamespace.to(`attempt:${attemptId}`).emit('exam:warning', { message });
    });

    socket.on('hr:terminate_exam', async ({ attemptId, reason }) => {
      const room = `attempt:${attemptId}`;
      proctorNamespace.to(room).emit('exam:force_terminated', { reason });

      try {
        await ExamAttempt.findByIdAndUpdate(attemptId, {
          status: 'DISQUALIFIED',
          'finalDecision.decision': 'REJECTED',
          'finalDecision.remarks': `Disqualified during live proctoring: ${reason}`
        });
      } catch (e) {
        console.error('[Socket Termination Error]', e.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
}

module.exports = setupProctorSocketHub;

