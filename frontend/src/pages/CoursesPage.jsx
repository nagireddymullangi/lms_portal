import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Button, Card, CardActions, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, LinearProgress, MenuItem, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { courseApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';

export default function CoursesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });
  const [form, setForm] = useState({ courseCode: '', courseName: '', description: '', durationHours: 20, level: 'INTERMEDIATE', passPercentage: 60 });

  const { data } = useQuery({
    queryKey: ['courses', search],
    queryFn: () => courseApi.search({ search: search || undefined, size: 12 }),
    placeholderData: { content: [] },
  });

  const { data: myEnrollments } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: courseApi.myEnrollments,
    placeholderData: { content: [] },
  });

  const enrollmentMap = useMemo(() => {
    const map = {};
    (myEnrollments?.content || []).forEach((e) => {
      map[e.courseId] = e;
    });
    return map;
  }, [myEnrollments]);

  const createMutation = useMutation({
    mutationFn: courseApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setOpen(false);
      setToast({ open: true, severity: 'success', message: 'Course created successfully.' });
    },
    onError: (err) => {
      setToast({
        open: true,
        severity: 'error',
        message: err?.response?.data?.message || 'Failed to create course.',
      });
    },
  });

  const enrollMutation = useMutation({
    mutationFn: courseApi.enroll,
    onSuccess: (_, courseId) => {
      setEnrolledIds((prev) => [...new Set([...prev, courseId])]);
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setToast({ open: true, severity: 'success', message: 'Successfully enrolled in course!' });
    },
    onError: (err, courseId) => {
      const status = err?.response?.status;
      if (status === 409) {
        setEnrolledIds((prev) => [...new Set([...prev, courseId])]);
        setToast({ open: true, severity: 'info', message: 'You are already enrolled in this course.' });
      } else {
        setToast({
          open: true,
          severity: 'error',
          message: err?.response?.data?.message || 'Unable to enroll in course.',
        });
      }
    },
  });

  const publishMutation = useMutation({
    mutationFn: courseApi.publish,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setToast({ open: true, severity: 'success', message: 'Course published.' });
    },
    onError: (err) => {
      setToast({
        open: true,
        severity: 'error',
        message: err?.response?.data?.message || 'Failed to publish course.',
      });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: courseApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setToast({ open: true, severity: 'info', message: 'Course archived.' });
    },
    onError: (err) => {
      setToast({
        open: true,
        severity: 'error',
        message: err?.response?.data?.message || 'Failed to archive course.',
      });
    },
  });

  return (
    <>
      <PageHeader
        title="Course Catalog"
        subtitle="Browse, publish, and enroll in enterprise training programs"
        action={
          hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']) && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Create Course
            </Button>
          )
        }
      />

      <Card sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          size="small"
          label="Search courses by title, code, or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      <Grid container spacing={2.5}>
        {(data?.content || []).map((course) => {
          const enrollment = enrollmentMap[course.id];
          const isEnrolled = Boolean(enrollment) || Boolean(course.enrolled) || enrolledIds.includes(course.id);
          const pct = Number(enrollment?.completionPercentage || 0);

          return (
            <Grid item xs={12} sm={6} lg={4} key={course.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Chip label={course.courseCode} size="small" color="primary" variant="outlined" />
                    <Chip label={course.status} size="small" color={course.status === 'PUBLISHED' ? 'success' : 'default'} />
                  </Stack>
                  <Typography variant="h6" gutterBottom>{course.courseName}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {course.description || 'Enterprise curriculum module'}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mb: isEnrolled ? 1.5 : 0 }}>
                    <Chip label={course.level} size="small" />
                    <Chip label={`${course.durationHours} hrs`} size="small" />
                  </Stack>
                  {isEnrolled && (
                    <>
                      <Typography variant="caption" color="text.secondary">
                        Progress: {pct.toFixed(0)}%
                      </Typography>
                      <LinearProgress variant="determinate" value={pct} sx={{ mt: 0.5, height: 6, borderRadius: 3 }} />
                    </>
                  )}
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, flexWrap: 'wrap', gap: 1 }}>
                  {isEnrolled ? (
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      startIcon={<PlayArrowIcon />}
                      onClick={() => navigate(`/courses/${course.id}`)}
                    >
                      {pct > 0 ? 'Continue' : 'Start Learning'}
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="small"
                        variant="contained"
                        disabled={enrollMutation.isPending}
                        onClick={() => enrollMutation.mutate(course.id)}
                      >
                        Enroll
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/courses/${course.id}`)}
                      >
                        Preview
                      </Button>
                    </>
                  )}
                  {course.status !== 'PUBLISHED' && hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']) && (
                    <Button size="small" variant="outlined" onClick={() => publishMutation.mutate(course.id)}>
                      Publish
                    </Button>
                  )}
                  {course.status !== 'ARCHIVED' && hasRole(['SUPER_ADMIN', 'ORG_ADMIN']) && (
                    <Button size="small" color="warning" onClick={() => archiveMutation.mutate(course.id)}>
                      Archive
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Course</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Course Code" value={form.courseCode} onChange={(e) => setForm({ ...form, courseCode: e.target.value })} />
            <TextField label="Course Name" value={form.courseName} onChange={(e) => setForm({ ...form, courseName: e.target.value })} />
            <TextField label="Description" multiline rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <TextField label="Duration (Hours)" type="number" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: Number(e.target.value) })} />
            <TextField select label="Level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              {['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'].map((lvl) => (
                <MenuItem key={lvl} value={lvl}>{lvl}</MenuItem>
              ))}
            </TextField>
            <TextField label="Pass Percentage (%)" type="number" value={form.passPercentage} onChange={(e) => setForm({ ...form, passPercentage: Number(e.target.value) })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => createMutation.mutate(form)}>Save</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}