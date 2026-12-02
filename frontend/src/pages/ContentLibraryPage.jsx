import React, { useState } from 'react';
import {
  Alert, Button, Card, CardActions, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { courseApi, sessionApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';

export default function ContentLibraryPage() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const canSchedule = hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']);
  const [open, setOpen] = useState(false);
  const [attendedIds, setAttendedIds] = useState([]);
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });
  const [form, setForm] = useState({
    courseId: '',
    title: '',
    description: '',
    platform: 'ZOOM',
    meetingLink: 'https://zoom.us/j/123456789',
    startDate: '',
    endDate: '',
  });

  const { data } = useQuery({
    queryKey: ['live-sessions'],
    queryFn: sessionApi.list,
    placeholderData: { content: [] },
  });

  const { data: coursesData } = useQuery({
    queryKey: ['courses-for-sessions'],
    queryFn: () => courseApi.search({ size: 50 }),
    enabled: canSchedule,
    placeholderData: { content: [] },
  });

  const scheduleMutation = useMutation({
    mutationFn: sessionApi.schedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-sessions'] });
      setOpen(false);
      setToast({ open: true, severity: 'success', message: 'Live session scheduled!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to schedule session' }),
  });

  const attendanceMutation = useMutation({
    mutationFn: sessionApi.markAttendance,
    onSuccess: (_, sessionId) => {
      setAttendedIds((prev) => [...new Set([...prev, sessionId])]);
      setToast({ open: true, severity: 'success', message: 'Attendance marked for live session!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to mark attendance' }),
  });

  return (
    <>
      <PageHeader
        title="Live Sessions & Content Hub"
        subtitle="Join scheduled Zoom, MS Teams, or Google Meet classes and mark attendance"
        action={
          canSchedule && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
              Schedule Live Session
            </Button>
          )
        }
      />

      <Grid container spacing={2.5}>
        {(data?.content || []).length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="body1" color="text.secondary">
                  No live sessions scheduled yet. Trainers can schedule Zoom or Microsoft Teams sessions using the button above.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ) : (
          data.content.map((session) => {
            const marked = attendedIds.includes(session.id);
            return (
              <Grid item xs={12} md={6} key={session.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Chip icon={<VideoCallIcon />} label={session.platform} color="primary" size="small" />
                      <Chip label={session.status} size="small" color="success" />
                    </Stack>
                    <Typography variant="h6">{session.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                      {session.description || 'Interactive instructor-led live training session'}
                    </Typography>
                    {session.startDate && (
                      <Typography variant="caption" color="text.secondary">
                        Starts: {new Date(session.startDate).toLocaleString()}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions sx={{ px: 2, pb: 2 }}>
                    <Button
                      size="small"
                      variant="contained"
                      endIcon={<OpenInNewIcon />}
                      href={session.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join Session
                    </Button>
                    <Button
                      size="small"
                      variant={marked ? 'outlined' : 'text'}
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      disabled={marked || attendanceMutation.isPending}
                      onClick={() => attendanceMutation.mutate(session.id)}
                    >
                      {marked ? 'Attendance Marked' : 'Mark Attendance'}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Schedule Live Session</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Course"
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: Number(e.target.value) })}
            >
              {(coursesData?.content || []).map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</MenuItem>
              ))}
            </TextField>
            <TextField label="Session Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <TextField label="Description" multiline rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <TextField select label="Platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              {['ZOOM', 'MS_TEAMS', 'CUSTOM'].map((p) => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
              ))}
            </TextField>
            <TextField label="Meeting Link" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} />
            <TextField
              label="Start Date & Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <TextField
              label="End Date & Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!form.courseId || !form.title || !form.startDate || !form.endDate || scheduleMutation.isPending}
            onClick={() => scheduleMutation.mutate(form)}
          >
            Schedule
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
