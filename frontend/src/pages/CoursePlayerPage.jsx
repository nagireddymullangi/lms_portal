import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, LinearProgress, List, ListItemButton, ListItemIcon,
  ListItemText, MenuItem, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import LinkIcon from '@mui/icons-material/Link';
import DescriptionIcon from '@mui/icons-material/Description';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { courseApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import { downloadAuthenticatedFile } from '../utils/download';
import PageHeader from '../components/PageHeader';

const CONTENT_TYPES = ['VIDEO', 'PDF', 'PPT', 'DOCUMENT', 'URL', 'SCORM'];

function getIcon(type, completed) {
  if (completed) return <CheckCircleIcon color="success" />;
  switch (type) {
    case 'VIDEO':
      return <PlayCircleOutlineIcon color="primary" />;
    case 'PDF':
      return <PictureAsPdfIcon color="error" />;
    case 'URL':
      return <LinkIcon color="info" />;
    default:
      return <DescriptionIcon color="action" />;
  }
}

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const [selectedId, setSelectedId] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });
  const [form, setForm] = useState({ title: '', description: '', type: 'VIDEO', externalUrl: '', file: null });

  const { data: progressData, isLoading } = useQuery({
    queryKey: ['course-progress', courseId],
    queryFn: () => courseApi.progress(courseId),
  });

  const contents = progressData?.contents || [];
  const completedIds = useMemo(() => new Set(progressData?.completedContentIds || []), [progressData]);
  const activeContent = useMemo(() => {
    if (contents.length === 0) return null;
    return contents.find((c) => c.id === selectedId) || contents[0];
  }, [contents, selectedId]);

  const enrollMutation = useMutation({
    mutationFn: () => courseApi.enroll(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-progress', courseId] });
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      setToast({ open: true, severity: 'success', message: 'Enrolled! You can now track lesson progress.' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Enrollment failed' }),
  });

  const completeMutation = useMutation({
    mutationFn: (contentId) => courseApi.markContentComplete(courseId, contentId),
    onSuccess: (updated) => {
      queryClient.setQueryData(['course-progress', courseId], updated);
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      const msg = updated.completionPercentage >= 100
        ? 'Course 100% completed! Your certificate has been issued.'
        : 'Lesson marked as completed!';
      setToast({ open: true, severity: 'success', message: msg });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to update progress' }),
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('title', form.title);
      if (form.description) fd.append('description', form.description);
      fd.append('type', form.type);
      if (form.externalUrl) fd.append('externalUrl', form.externalUrl);
      if (form.file) fd.append('file', form.file);
      return courseApi.uploadContent(courseId, fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-progress', courseId] });
      setUploadOpen(false);
      setForm({ title: '', description: '', type: 'VIDEO', externalUrl: '', file: null });
      setToast({ open: true, severity: 'success', message: 'Lesson content added!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to add content' }),
  });

  const course = progressData?.course;
  const pct = Number(progressData?.completionPercentage || 0);

  return (
    <>
      <PageHeader
        title={course?.courseName || 'Course Player'}
        subtitle={`${course?.courseCode || ''} • ${course?.level || ''} • ${course?.durationHours || 0} hrs`}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/courses')}>
              Back to Catalog
            </Button>
            {hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']) && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setUploadOpen(true)}>
                Add Lesson
              </Button>
            )}
          </Stack>
        }
      />

      {!isLoading && progressData && (
        <Card sx={{ mb: 2.5 }}>
          <CardContent>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
              <Box sx={{ flexGrow: 1 }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="subtitle2">Course Progress</Typography>
                  <Typography variant="subtitle2" fontWeight={700}>{pct.toFixed(0)}%</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={pct} sx={{ height: 10, borderRadius: 5 }} />
              </Box>
              {!progressData.enrolled ? (
                <Button variant="contained" onClick={() => enrollMutation.mutate()} disabled={enrollMutation.isPending}>
                  Enroll to Track Progress
                </Button>
              ) : progressData.certificateNumber ? (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<WorkspacePremiumIcon />}
                  onClick={() =>
                    downloadAuthenticatedFile(
                      `/certificates/${progressData.certificateNumber}/download`,
                      `${progressData.certificateNumber}.pdf`
                    )
                  }
                >
                  Download Certificate ({progressData.certificateNumber})
                </Button>
              ) : (
                <Chip label={`${completedIds.size} / ${contents.length} lessons completed`} color="primary" variant="outlined" />
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 2 }}>
                <Typography variant="h6">Curriculum ({contents.length})</Typography>
              </Box>
              <Divider />
              {contents.length === 0 ? (
                <Box sx={{ p: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    No lessons uploaded yet.
                  </Typography>
                </Box>
              ) : (
                <List disablePadding>
                  {contents.map((item, idx) => {
                    const done = completedIds.has(item.id);
                    const selected = activeContent?.id === item.id;
                    return (
                      <ListItemButton
                        key={item.id}
                        selected={selected}
                        onClick={() => setSelectedId(item.id)}
                        divider
                      >
                        <ListItemIcon>{getIcon(item.contentType, done)}</ListItemIcon>
                        <ListItemText
                          primary={`${idx + 1}. ${item.title}`}
                          secondary={`${item.contentType}${item.durationMinutes ? ` • ${item.durationMinutes} min` : ''}`}
                        />
                        {!done && <RadioButtonUncheckedIcon fontSize="small" color="disabled" />}
                      </ListItemButton>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ minHeight: 420 }}>
            <CardContent>
              {!activeContent ? (
                <Typography color="text.secondary">Select a lesson from the curriculum to begin learning.</Typography>
              ) : (
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Box>
                      <Chip label={activeContent.contentType} size="small" color="primary" sx={{ mb: 1 }} />
                      <Typography variant="h5">{activeContent.title}</Typography>
                    </Box>
                    {progressData?.enrolled && (
                      <Button
                        variant={completedIds.has(activeContent.id) ? 'outlined' : 'contained'}
                        color="success"
                        startIcon={<CheckCircleIcon />}
                        disabled={completedIds.has(activeContent.id) || completeMutation.isPending}
                        onClick={() => completeMutation.mutate(activeContent.id)}
                      >
                        {completedIds.has(activeContent.id) ? 'Completed' : 'Mark as Complete'}
                      </Button>
                    )}
                  </Stack>

                  {activeContent.description && (
                    <Typography variant="body1" color="text.secondary">
                      {activeContent.description}
                    </Typography>
                  )}

                  <Divider />

                  {activeContent.storageProvider === 'EXTERNAL_URL' && activeContent.fileUrl ? (
                    activeContent.fileUrl.includes('youtube.com/embed') || activeContent.fileUrl.includes('vimeo.com') ? (
                      <Box sx={{ position: 'relative', pt: '56.25%', borderRadius: 2, overflow: 'hidden', bgcolor: 'black' }}>
                        <iframe
                          src={activeContent.fileUrl}
                          title={activeContent.title}
                          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                          allowFullScreen
                        />
                      </Box>
                    ) : (
                      <Box sx={{ p: 3, borderRadius: 2, bgcolor: 'action.hover' }}>
                        <Typography variant="subtitle1" gutterBottom>External Learning Resource</Typography>
                        <Button variant="contained" href={activeContent.fileUrl} target="_blank" rel="noreferrer">
                          Open Resource
                        </Button>
                      </Box>
                    )
                  ) : (
                    <Box sx={{ p: 3, borderRadius: 2, bgcolor: 'action.hover' }}>
                      <Typography variant="subtitle1" gutterBottom>Uploaded Course Material</Typography>
                      <Button
                        variant="contained"
                        startIcon={<DownloadIcon />}
                        onClick={() =>
                          downloadAuthenticatedFile(
                            `/courses/contents/${activeContent.id}/download`,
                            `${activeContent.title.replace(/\s+/g, '_')}`
                          )
                        }
                      >
                        Download / Open File
                      </Button>
                    </Box>
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={uploadOpen} onClose={() => setUploadOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Course Lesson</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Lesson Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <TextField label="Description" multiline rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <TextField select label="Content Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {CONTENT_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <TextField
              label="External URL (YouTube embed, docs link, etc.)"
              value={form.externalUrl}
              onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
              helperText="Provide either an External URL or upload a file below"
            />
            <Button variant="outlined" component="label">
              {form.file ? `Selected: ${form.file.name}` : 'Upload File (Video / PDF / PPT / Doc)'}
              <input type="file" hidden onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} />
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!form.title || uploadMutation.isPending} onClick={() => uploadMutation.mutate()}>
            Save Lesson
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
