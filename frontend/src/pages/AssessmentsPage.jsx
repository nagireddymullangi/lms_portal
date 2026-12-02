import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormControlLabel, MenuItem, Radio, RadioGroup, Snackbar,
  Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs,
  TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TimerIcon from '@mui/icons-material/Timer';
import GradeIcon from '@mui/icons-material/Grade';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assessmentApi, courseApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';

export default function AssessmentsPage() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const isTrainer = hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']);
  const [tab, setTab] = useState(0);
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  // Quiz Runner state
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  // Create Assessment state
  const [createOpen, setCreateOpen] = useState(false);
  const [newAssessment, setNewAssessment] = useState({
    courseId: '',
    title: '',
    description: '',
    assessmentType: 'OBJECTIVE',
    durationMinutes: 30,
    totalMarks: 10,
    passingMarks: 6,
    questions: [
      {
        questionType: 'MCQ',
        questionText: '',
        marks: 5,
        answers: [
          { answerText: '', correct: true },
          { answerText: '', correct: false },
          { answerText: '', correct: false },
        ],
      },
    ],
  });

  // Evaluate Submission state
  const [evalTarget, setEvalTarget] = useState(null);
  const [evalForm, setEvalForm] = useState({ obtainedMarks: 0, feedback: '' });

  const { data } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => assessmentApi.list({ size: 50 }),
    placeholderData: { content: [] },
  });

  const { data: coursesData } = useQuery({
    queryKey: ['courses-for-assessments'],
    queryFn: () => courseApi.search({ size: 50 }),
    enabled: isTrainer,
    placeholderData: { content: [] },
  });

  const { data: submissionsData } = useQuery({
    queryKey: ['my-submissions'],
    queryFn: assessmentApi.mySubmissions,
    placeholderData: { content: [] },
  });

  const { data: pendingData } = useQuery({
    queryKey: ['pending-evaluations'],
    queryFn: assessmentApi.pendingEvaluations,
    enabled: isTrainer,
    placeholderData: [],
  });

  const { data: quizDetail } = useQuery({
    queryKey: ['assessment-detail', activeQuizId],
    queryFn: () => assessmentApi.detail(activeQuizId),
    enabled: Boolean(activeQuizId),
  });

  useEffect(() => {
    if (quizDetail && !lastResult) {
      setSecondsLeft((quizDetail.durationMinutes || 30) * 60);
    }
  }, [quizDetail, lastResult]);

  const submitMutation = useMutation({
    mutationFn: assessmentApi.submit,
    onSuccess: (res) => {
      setLastResult(res);
      setSecondsLeft(null);
      queryClient.invalidateQueries({ queryKey: ['my-submissions'] });
      queryClient.invalidateQueries({ queryKey: ['pending-evaluations'] });
      setToast({ open: true, severity: 'success', message: 'Assessment submitted!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Submission failed' }),
  });

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0 || lastResult) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          if (activeQuizId) {
            submitMutation.mutate({ assessmentId: activeQuizId, answers: quizAnswers });
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, lastResult, activeQuizId, quizAnswers, submitMutation]);

  const createMutation = useMutation({
    mutationFn: assessmentApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      setCreateOpen(false);
      setToast({ open: true, severity: 'success', message: 'Assessment created!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to create assessment' }),
  });

  const evaluateMutation = useMutation({
    mutationFn: ({ id, payload }) => assessmentApi.evaluate(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-evaluations'] });
      setEvalTarget(null);
      setToast({ open: true, severity: 'success', message: 'Submission evaluated!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Evaluation failed' }),
  });

  const startQuiz = (id) => {
    setQuizAnswers({});
    setLastResult(null);
    setSecondsLeft(null);
    setActiveQuizId(id);
  };

  const closeQuiz = () => {
    setActiveQuizId(null);
    setLastResult(null);
    setSecondsLeft(null);
  };

  const formatTime = (sec) => {
    if (sec === null) return '--:--';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const addQuestionRow = () => {
    setNewAssessment((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          questionType: 'MCQ',
          questionText: '',
          marks: 5,
          answers: [
            { answerText: '', correct: true },
            { answerText: '', correct: false },
          ],
        },
      ],
    }));
  };

  return (
    <>
      <PageHeader
        title="Assessments & Evaluations"
        subtitle="Take timed objective/coding assessments, track grades, and evaluate submissions"
        action={
          isTrainer && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
              Create Assessment
            </Button>
          )
        }
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Assessments" />
        <Tab label={`My Submissions (${submissionsData?.content?.length || 0})`} />
        {isTrainer && <Tab label={`Pending Evaluations (${pendingData?.length || 0})`} />}
      </Tabs>

      {tab === 0 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Course</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Questions</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Total / Pass</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.content || []).map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>{a.title}</TableCell>
                    <TableCell>{a.courseName}</TableCell>
                    <TableCell><Chip label={a.assessmentType} size="small" /></TableCell>
                    <TableCell>{a.questionCount}</TableCell>
                    <TableCell>{a.durationMinutes} min</TableCell>
                    <TableCell>{a.totalMarks} / {a.passingMarks}</TableCell>
                    <TableCell><Chip label={a.status} size="small" color="primary" /></TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<PlayArrowIcon />}
                        onClick={() => startQuiz(a.id)}
                      >
                        Take Test
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {tab === 1 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Assessment</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Percentage</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Result</TableCell>
                  <TableCell>Feedback</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(submissionsData?.content || []).map((s) => (
                  <TableRow key={s.id} hover>
                    <TableCell>{s.assessmentTitle}</TableCell>
                    <TableCell>{s.obtainedMarks}</TableCell>
                    <TableCell>{s.percentage}%</TableCell>
                    <TableCell><Chip label={s.evaluationStatus} size="small" /></TableCell>
                    <TableCell>
                      <Chip
                        label={s.evaluationStatus === 'PENDING_EVALUATION' ? 'PENDING' : s.passed ? 'PASSED' : 'FAILED'}
                        color={s.evaluationStatus === 'PENDING_EVALUATION' ? 'warning' : s.passed ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{s.feedback || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {tab === 2 && isTrainer && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Assessment</TableCell>
                  <TableCell>Learner</TableCell>
                  <TableCell>Submitted At</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(pendingData || []).map((s) => (
                  <TableRow key={s.id} hover>
                    <TableCell>{s.assessmentTitle}</TableCell>
                    <TableCell>{s.learnerName}</TableCell>
                    <TableCell>{s.submittedAt}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<GradeIcon />}
                        onClick={() => {
                          setEvalTarget(s);
                          setEvalForm({ obtainedMarks: Number(s.obtainedMarks || 0), feedback: '' });
                        }}
                      >
                        Evaluate
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Interactive Quiz Runner Dialog */}
      <Dialog open={Boolean(activeQuizId)} onClose={closeQuiz} maxWidth="md" fullWidth>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">{quizDetail?.title || 'Loading Assessment...'}</Typography>
            {!lastResult && (
              <Chip icon={<TimerIcon />} label={formatTime(secondsLeft)} color={secondsLeft !== null && secondsLeft < 60 ? 'error' : 'primary'} />
            )}
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {lastResult ? (
            <Card variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h5" gutterBottom>
                {lastResult.evaluationStatus === 'PENDING_EVALUATION'
                  ? 'Submitted for Trainer Review'
                  : lastResult.passed
                  ? 'Congratulations! You Passed!'
                  : 'Assessment Completed'}
              </Typography>
              <Typography variant="h4" color="primary" sx={{ my: 1 }}>
                {lastResult.obtainedMarks} ({lastResult.percentage}%)
              </Typography>
              <Chip
                label={lastResult.evaluationStatus}
                color={lastResult.passed ? 'success' : 'warning'}
                sx={{ mt: 1 }}
              />
            </Card>
          ) : (
            <Stack spacing={3}>
              {(quizDetail?.questions || []).length === 0 ? (
                <Typography color="text.secondary">No questions configured for this assessment yet.</Typography>
              ) : (
                quizDetail.questions.map((q, idx) => (
                  <Box key={q.id}>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Q{idx + 1}. {q.questionText} ({q.marks} marks)
                    </Typography>
                    {(q.questionType === 'MCQ' || q.questionType === 'TRUE_FALSE') && q.options?.length > 0 ? (
                      <RadioGroup
                        value={quizAnswers[q.id] || ''}
                        onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })}
                      >
                        {q.options.map((opt, i) => (
                          <FormControlLabel key={i} value={opt} control={<Radio />} label={opt} />
                        ))}
                      </RadioGroup>
                    ) : (
                      <TextField
                        fullWidth
                        multiline={q.questionType === 'DESCRIPTIVE' || q.questionType === 'CODING'}
                        rows={q.questionType === 'DESCRIPTIVE' || q.questionType === 'CODING' ? 4 : 1}
                        placeholder={q.codeTemplate || 'Enter your answer...'}
                        value={quizAnswers[q.id] || ''}
                        onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })}
                      />
                    )}
                    <Divider sx={{ mt: 2 }} />
                  </Box>
                ))
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeQuiz}>{lastResult ? 'Close' : 'Cancel'}</Button>
          {!lastResult && (
            <Button
              variant="contained"
              disabled={submitMutation.isPending}
              onClick={() => submitMutation.mutate({ assessmentId: activeQuizId, answers: quizAnswers })}
            >
              Submit Assessment
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Create Assessment Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Assessment</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Course"
              value={newAssessment.courseId}
              onChange={(e) => setNewAssessment({ ...newAssessment, courseId: Number(e.target.value) })}
            >
              {(coursesData?.content || []).map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</MenuItem>
              ))}
            </TextField>
            <TextField
              label="Title"
              value={newAssessment.title}
              onChange={(e) => setNewAssessment({ ...newAssessment, title: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                fullWidth
                label="Type"
                value={newAssessment.assessmentType}
                onChange={(e) => setNewAssessment({ ...newAssessment, assessmentType: e.target.value })}
              >
                {['OBJECTIVE', 'SUBJECTIVE', 'CODING', 'ASSIGNMENT'].map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                type="number"
                label="Duration (min)"
                value={newAssessment.durationMinutes}
                onChange={(e) => setNewAssessment({ ...newAssessment, durationMinutes: Number(e.target.value) })}
              />
              <TextField
                fullWidth
                type="number"
                label="Total Marks"
                value={newAssessment.totalMarks}
                onChange={(e) => setNewAssessment({ ...newAssessment, totalMarks: Number(e.target.value) })}
              />
              <TextField
                fullWidth
                type="number"
                label="Passing Marks"
                value={newAssessment.passingMarks}
                onChange={(e) => setNewAssessment({ ...newAssessment, passingMarks: Number(e.target.value) })}
              />
            </Stack>

            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle1">Questions</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={addQuestionRow}>Add Question</Button>
            </Stack>
            {newAssessment.questions.map((q, qi) => (
              <Card key={qi} variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={2}>
                      <TextField
                        fullWidth
                        label={`Question ${qi + 1}`}
                        value={q.questionText}
                        onChange={(e) => {
                          const qs = [...newAssessment.questions];
                          qs[qi].questionText = e.target.value;
                          setNewAssessment({ ...newAssessment, questions: qs });
                        }}
                      />
                      <TextField
                        type="number"
                        label="Marks"
                        sx={{ width: 120 }}
                        value={q.marks}
                        onChange={(e) => {
                          const qs = [...newAssessment.questions];
                          qs[qi].marks = Number(e.target.value);
                          setNewAssessment({ ...newAssessment, questions: qs });
                        }}
                      />
                    </Stack>
                    {q.answers.map((ans, ai) => (
                      <Stack key={ai} direction="row" spacing={1} alignItems="center">
                        <TextField
                          fullWidth
                          size="small"
                          label={`Option ${ai + 1}${ans.correct ? ' (Correct)' : ''}`}
                          value={ans.answerText}
                          onChange={(e) => {
                            const qs = [...newAssessment.questions];
                            qs[qi].answers[ai].answerText = e.target.value;
                            setNewAssessment({ ...newAssessment, questions: qs });
                          }}
                        />
                        <Button
                          size="small"
                          variant={ans.correct ? 'contained' : 'outlined'}
                          color={ans.correct ? 'success' : 'inherit'}
                          onClick={() => {
                            const qs = [...newAssessment.questions];
                            qs[qi].answers = qs[qi].answers.map((item, idx) => ({ ...item, correct: idx === ai }));
                            setNewAssessment({ ...newAssessment, questions: qs });
                          }}
                        >
                          {ans.correct ? 'Correct' : 'Mark Correct'}
                        </Button>
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!newAssessment.courseId || !newAssessment.title || createMutation.isPending}
            onClick={() => createMutation.mutate(newAssessment)}
          >
            Save Assessment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Evaluate Submission Dialog */}
      <Dialog open={Boolean(evalTarget)} onClose={() => setEvalTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Evaluate Submission: {evalTarget?.learnerName}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              type="number"
              label="Obtained Marks"
              value={evalForm.obtainedMarks}
              onChange={(e) => setEvalForm({ ...evalForm, obtainedMarks: Number(e.target.value) })}
            />
            <TextField
              label="Trainer Feedback"
              multiline
              rows={3}
              value={evalForm.feedback}
              onChange={(e) => setEvalForm({ ...evalForm, feedback: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEvalTarget(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => evaluateMutation.mutate({ id: evalTarget.id, payload: evalForm })}
          >
            Submit Grade
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}
