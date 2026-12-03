import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import VerifiedIcon from '@mui/icons-material/Verified';
import AddIcon from '@mui/icons-material/Add';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { certificateApi, courseApi, userApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import { downloadAuthenticatedFile } from '../utils/download';
import PageHeader from '../components/PageHeader';

export default function CertificatesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const canIssue = hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']);
  const [issueOpen, setIssueOpen] = useState(false);
  const [form, setForm] = useState({ learnerId: '', courseId: '' });
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const { data } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: certificateApi.myCertificates,
    placeholderData: { content: [] },
  });

  const { data: usersData } = useQuery({
    queryKey: ['users-for-certs'],
    queryFn: () => userApi.search({ size: 50 }),
    enabled: canIssue,
    placeholderData: { content: [] },
  });

  const { data: coursesData } = useQuery({
    queryKey: ['courses-for-certs'],
    queryFn: () => courseApi.search({ size: 50 }),
    enabled: canIssue,
    placeholderData: { content: [] },
  });

  const issueMutation = useMutation({
    mutationFn: () => certificateApi.issue(form.learnerId, form.courseId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      setIssueOpen(false);
      setToast({ open: true, severity: 'success', message: `Certificate ${res.certificateNumber} issued!` });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to issue certificate' }),
  });

  return (
    <>
      <PageHeader
        title="My Certificates"
        subtitle="QR-verified PDF certificates earned from completed courses"
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<VerifiedIcon />} onClick={() => navigate('/verify')}>
              Verify a Certificate
            </Button>
            {canIssue && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setIssueOpen(true)}>
                Issue Certificate
              </Button>
            )}
          </Stack>
        }
      />
      <Grid container spacing={2.5}>
        {(data?.content || []).length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Complete a course (100% progress) to automatically generate your QR-verified certificate.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ) : (
          data.content.map((cert) => (
            <Grid item xs={12} md={6} key={cert.id}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Chip icon={<VerifiedIcon />} label={cert.certificateNumber} color="success" size="small" />
                    <Chip label={cert.status} size="small" />
                  </Stack>
                  <Typography variant="h6">{cert.courseName}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Issued on {cert.issueDate} by {cert.organizationName}
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={() =>
                      downloadAuthenticatedFile(
                        `/certificates/${cert.certificateNumber}/download`,
                        `${cert.certificateNumber}.pdf`
                      )
                    }
                  >
                    Download PDF
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      <Dialog open={issueOpen} onClose={() => setIssueOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Issue Certificate</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select label="Learner" value={form.learnerId} onChange={(e) => setForm({ ...form, learnerId: Number(e.target.value) })}>
              {(usersData?.content || []).map((u) => (
                <MenuItem key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</MenuItem>
              ))}
            </TextField>
            <TextField select label="Course" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: Number(e.target.value) })}>
              {(coursesData?.content || []).map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIssueOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!form.learnerId || !form.courseId || issueMutation.isPending} onClick={() => issueMutation.mutate()}>
            Issue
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
