import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Grid, Link, Stack, TextField, Typography,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import VerifiedIcon from '@mui/icons-material/Verified';
import InsightsIcon from '@mui/icons-material/Insights';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import { authApi } from '../services/lmsService';
import { setCredentials } from '../redux/authSlice';

const validationSchema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

const LMS_FEATURES = [
  {
    icon: <PlayCircleOutlineIcon sx={{ color: '#818CF8' }} />,
    title: 'Interactive Course Player',
    desc: 'Stream lessons, track module progress, and unlock auto-issued certificates at 100% completion.',
  },
  {
    icon: <AutoAwesomeIcon sx={{ color: '#34D399' }} />,
    title: 'AI Tutor & Skill Gap Engine',
    desc: 'Context-aware AI chatbot, personalized study roadmaps, and instant topic practice quizzes.',
  },
  {
    icon: <VerifiedIcon sx={{ color: '#38BDF8' }} />,
    title: 'Timed Assessments & QR Credentials',
    desc: 'Auto-graded objective tests, trainer evaluations, and publicly verifiable PDF certificates.',
  },
  {
    icon: <InsightsIcon sx={{ color: '#F472B6' }} />,
    title: 'Live Sessions, Analytics & Placements',
    desc: 'Zoom/Teams classes, real-time completion reports, and end-to-end career placement tracking.',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setError('');
      try {
        const data = await authApi.login(values);
        dispatch(setCredentials(data));
        navigate('/dashboard');
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid email or password');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box
      className="lms-aurora-dark"
      sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', py: { xs: 4, md: 6 } }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          {/* Left Column: LMS Platform Overview */}
          <Grid item xs={12} md={7} className="lms-page-enter">
            <Chip
              icon={<AutoAwesomeIcon sx={{ color: '#818CF8 !important' }} />}
              label="AI-Powered Enterprise Learning Management System"
              sx={{
                mb: 2.5,
                bgcolor: 'rgba(99, 102, 241, 0.14)',
                color: '#C7D2FE',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                fontWeight: 600,
              }}
            />

            <Typography
              variant="h3"
              sx={{
                color: '#F8FAFC',
                fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                mb: 2,
              }}
            >
              Upskill Teams Faster with{' '}
              <Box component="span" className="lms-gradient-text">
                Intelligent Learning
              </Box>
            </Typography>

            <Typography variant="body1" sx={{ color: '#94A3B8', mb: 4, maxWidth: 560, lineHeight: 1.7 }}>
              A unified multi-tenant LMS built for enterprises, universities, and training institutes—combining
              structured courses, live instructor sessions, automated assessments, AI skill-gap coaching, and
              placement tracking in one workspace.
            </Typography>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              {LMS_FEATURES.map((feat) => (
                <Grid item xs={12} sm={6} key={feat.title}>
                  <Box
                    sx={{
                      p: 2,
                      height: '100%',
                      borderRadius: 3,
                      bgcolor: 'rgba(15, 23, 42, 0.62)',
                      border: '1px solid rgba(148, 163, 184, 0.14)',
                      backdropFilter: 'blur(12px)',
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 0.75 }}>
                      {feat.icon}
                      <Typography variant="subtitle2" sx={{ color: '#F1F5F9', fontWeight: 700 }}>
                        {feat.title}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', lineHeight: 1.5 }}>
                      {feat.desc}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center" sx={{ color: '#94A3B8' }}>
              <Typography variant="caption" sx={{ color: '#CBD5E1', fontWeight: 600 }}>
                Role-Based Access • JWT Security • Real-Time Analytics
              </Typography>
              <Link
                component={RouterLink}
                to="/verify"
                variant="caption"
                sx={{ color: '#818CF8', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                Verify a Certificate →
              </Link>
            </Stack>
          </Grid>

          {/* Right Column: Sign In Card */}
          <Grid item xs={12} md={5}>
            <Card className="lms-page-enter" sx={{ maxWidth: 420, mx: 'auto' }}>
              <CardContent sx={{ p: 4 }}>
                <Stack alignItems="center" spacing={1} sx={{ mb: 3 }}>
                  <SchoolIcon color="primary" sx={{ fontSize: 44 }} />
                  <Typography variant="h5" className="lms-gradient-text">Enterprise LMS</Typography>
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    Sign in to your AI-Powered Learning Workspace
                  </Typography>
                </Stack>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <form onSubmit={formik.handleSubmit} noValidate>
                  <Stack spacing={2.5}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      name="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.email && Boolean(formik.errors.email)}
                      helperText={formik.touched.email && formik.errors.email}
                    />
                    <TextField
                      fullWidth
                      label="Password"
                      name="password"
                      type="password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.password && Boolean(formik.errors.password)}
                      helperText={formik.touched.password && formik.errors.password}
                    />
                    <Button type="submit" variant="contained" size="large" disabled={formik.isSubmitting}>
                      {formik.isSubmitting ? 'Signing in...' : 'Sign In'}
                    </Button>
                  </Stack>
                </form>

                <Stack direction="row" justifyContent="space-between" sx={{ mt: 2.5 }}>
                  <Link component={RouterLink} to="/forgot-password" variant="body2">
                    Forgot password?
                  </Link>
                  <Link component={RouterLink} to="/reset-password" variant="body2">
                    Have a reset token?
                  </Link>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
