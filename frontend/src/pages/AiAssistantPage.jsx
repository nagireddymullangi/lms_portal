import React, { useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Divider, FormControlLabel, Grid,
  LinearProgress, Radio, RadioGroup, Stack, Tab, Tabs, TextField, Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import QuizIcon from '@mui/icons-material/Quiz';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useQuery, useMutation } from '@tanstack/react-query';
import { aiApi } from '../services/lmsService';
import PageHeader from '../components/PageHeader';

const QUICK_PROMPTS = [
  'Analyze my skill gaps',
  'What is my course progress?',
  'How do I earn a certificate?',
];

export default function AiAssistantPage() {
  const [tab, setTab] = useState(0);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! I am your context-aware AI Learning Assistant. Ask me about your enrolled courses, skill gaps, certifications, or use the Study Plan & Practice Quiz tabs.' },
  ]);

  // Study Plan state
  const [planForm, setPlanForm] = useState({ targetRole: 'Cloud & AI Solutions Architect', weeks: 4, hoursPerWeek: 6 });

  // Practice Quiz state
  const [quizTopic, setQuizTopic] = useState('Spring Boot & Microservices');
  const [quizSelections, setQuizSelections] = useState({});
  const [showQuizResults, setShowQuizResults] = useState(false);

  const { data: skillGap } = useQuery({
    queryKey: ['ai-skill-gap'],
    queryFn: aiApi.skillGap,
    placeholderData: { skills: [], recommendedCertifications: [], aiSummary: '' },
  });

  const chatMutation = useMutation({
    mutationFn: aiApi.chat,
    onSuccess: (res) => {
      setMessages((prev) => [...prev, { sender: 'ai', text: res.reply, model: res.modelUsed }]);
    },
  });

  const planMutation = useMutation({
    mutationFn: aiApi.studyPlan,
  });

  const quizMutation = useMutation({
    mutationFn: aiApi.practiceQuiz,
    onSuccess: () => {
      setQuizSelections({});
      setShowQuizResults(false);
    },
  });

  const sendPrompt = (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');
    chatMutation.mutate(text);
  };

  const handleSend = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <>
      <PageHeader
        title="AI Learning Assistant & Skill Engine"
        subtitle="Context-aware AI tutor, personalized study roadmaps, and instant practice quizzes"
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5 }}>
        <Tab icon={<SmartToyIcon />} iconPosition="start" label="AI Tutor & Skill Gaps" />
        <Tab icon={<CalendarMonthIcon />} iconPosition="start" label="AI Study Plan" />
        <Tab icon={<QuizIcon />} iconPosition="start" label="AI Practice Quiz" />
      </Tabs>

      {tab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Skill Gap Analysis</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {skillGap?.aiSummary || 'Analyzing your current vs required competency levels...'}
                </Typography>
                <Stack spacing={2}>
                  {(skillGap?.skills || []).map((s) => (
                    <Box key={s.skillName}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={600}>{s.skillName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Level {s.currentLevel}/{s.requiredLevel} (Gap: {s.gapScore})
                        </Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={(s.currentLevel / s.requiredLevel) * 100} />
                    </Box>
                  ))}
                </Stack>

                <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>Recommended Certifications</Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {(skillGap?.recommendedCertifications || []).map((c) => (
                    <Chip key={c} label={c} size="small" color="primary" variant="outlined" />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ height: 500, display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, overflowY: 'auto' }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                  <SmartToyIcon color="primary" />
                  <Typography variant="h6">AI Learning Chatbot</Typography>
                </Stack>
                <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 2 }}>
                  {QUICK_PROMPTS.map((q) => (
                    <Chip key={q} label={q} size="small" variant="outlined" onClick={() => sendPrompt(q)} />
                  ))}
                </Stack>
                <Stack spacing={1.5}>
                  {messages.map((m, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                        bgcolor: m.sender === 'user' ? 'primary.main' : 'action.hover',
                        color: m.sender === 'user' ? '#fff' : 'text.primary',
                        px: 2,
                        py: 1.25,
                        borderRadius: 2,
                        maxWidth: '85%',
                      }}
                    >
                      <Typography variant="body2">{m.text}</Typography>
                      {m.model && (
                        <Typography variant="caption" sx={{ opacity: 0.65, display: 'block', mt: 0.5 }}>
                          {m.model}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Stack>
              </CardContent>
              <Box component="form" onSubmit={handleSend} sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Ask about your progress, skills, or courses..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <Button type="submit" variant="contained" endIcon={<SendIcon />} disabled={chatMutation.isPending}>
                  Send
                </Button>
              </Box>
            </Card>
          </Grid>
        </Grid>
      )}

      {tab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Personalized Study Plan Generator</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, mt: 1 }}>
              <TextField
                fullWidth
                label="Target Role / Goal"
                value={planForm.targetRole}
                onChange={(e) => setPlanForm({ ...planForm, targetRole: e.target.value })}
              />
              <TextField
                type="number"
                label="Weeks"
                sx={{ width: { sm: 140 } }}
                value={planForm.weeks}
                onChange={(e) => setPlanForm({ ...planForm, weeks: Number(e.target.value) })}
              />
              <TextField
                type="number"
                label="Hours / Week"
                sx={{ width: { sm: 160 } }}
                value={planForm.hoursPerWeek}
                onChange={(e) => setPlanForm({ ...planForm, hoursPerWeek: Number(e.target.value) })}
              />
              <Button
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
                disabled={planMutation.isPending}
                onClick={() => planMutation.mutate(planForm)}
                sx={{ minWidth: 180 }}
              >
                Generate Plan
              </Button>
            </Stack>

            {planMutation.data && (
              <>
                <Alert severity="info" sx={{ mb: 2 }}>{planMutation.data.summary}</Alert>
                <Grid container spacing={2}>
                  {planMutation.data.schedule.map((w) => (
                    <Grid item xs={12} md={6} key={w.weekNumber}>
                      <Card variant="outlined">
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Chip label={`Week ${w.weekNumber}`} color="primary" size="small" />
                            <Chip label={`${w.estimatedHours} hrs`} size="small" />
                          </Stack>
                          <Typography variant="subtitle1" fontWeight={700} gutterBottom>{w.focusArea}</Typography>
                          {w.tasks.map((t, i) => (
                            <Typography key={i} variant="body2" color="text.secondary">• {t}</Typography>
                          ))}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>AI Practice Quiz Generator</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, mt: 1 }}>
              <TextField
                fullWidth
                label="Topic or Skill (e.g. Kubernetes, React, Spring Security)"
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
              />
              <Button
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
                disabled={!quizTopic.trim() || quizMutation.isPending}
                onClick={() => quizMutation.mutate({ topic: quizTopic, questionCount: 3 })}
                sx={{ minWidth: 180 }}
              >
                Generate Quiz
              </Button>
            </Stack>

            {quizMutation.data && (
              <Stack spacing={2.5}>
                {quizMutation.data.questions.map((q, idx) => {
                  const chosen = quizSelections[idx];
                  const isCorrect = chosen === q.correctAnswer;
                  return (
                    <Card key={idx} variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                          {idx + 1}. {q.question}
                        </Typography>
                        <RadioGroup
                          value={chosen || ''}
                          onChange={(e) => setQuizSelections({ ...quizSelections, [idx]: e.target.value })}
                        >
                          {q.options.map((opt) => (
                            <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />
                          ))}
                        </RadioGroup>
                        {showQuizResults && (
                          <Alert severity={isCorrect ? 'success' : 'warning'} sx={{ mt: 1.5 }}>
                            {isCorrect ? 'Correct! ' : `Correct answer: ${q.correctAnswer}. `}
                            {q.explanation}
                          </Alert>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
                <Divider />
                <Button variant="contained" color="success" onClick={() => setShowQuizResults(true)} sx={{ alignSelf: 'flex-start' }}>
                  Check Answers
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
