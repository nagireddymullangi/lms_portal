import React, { useState } from 'react';
import {
  Alert, Avatar, Button, Card, CardContent, Chip, Divider, Grid, LinearProgress,
  Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import LockResetIcon from '@mui/icons-material/LockReset';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { authApi, certificateApi, courseApi } from '../services/lmsService';
import PageHeader from '../components/PageHeader';

export default function ProfilePage() {
  const { user } = useAuth();
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const { data: enrollments } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: courseApi.myEnrollments,
    placeholderData: { content: [] },
  });

  const { data: certificates } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: certificateApi.myCertificates,
    placeholderData: { content: [] },
  });

  const pwdMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      setPwdForm({ currentPassword: '', newPassword: '' });
      setToast({ open: true, severity: 'success', message: 'Password updated successfully!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to change password' }),
  });

  return (
    <>
      <PageHeader
        title="My Profile & Learning Portfolio"
        subtitle="Account details, active roles, course progress, and security settings"
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <Stack spacing={2.5}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Avatar sx={{ width: 72, height: 72, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: 28 }}>
                  {user?.fullName?.[0] || 'U'}
                </Avatar>
                <Typography variant="h6">{user?.fullName}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {user?.email}
                </Typography>
                <Stack direction="row" justifyContent="center" flexWrap="wrap" gap={0.75}>
                  {(user?.roles || []).map((r) => (
                    <Chip key={r} label={r} size="small" color="primary" variant="outlined" />
                  ))}
                </Stack>
                <Divider sx={{ my: 2.5 }} />
                <Stack direction="row" justifyContent="space-around">
                  <div>
                    <Typography variant="h5" fontWeight={700}>{enrollments?.content?.length || 0}</Typography>
                    <Typography variant="caption" color="text.secondary">Enrolled</Typography>
                  </div>
                  <div>
                    <Typography variant="h5" fontWeight={700}>{certificates?.content?.length || 0}</Typography>
                    <Typography variant="caption" color="text.secondary">Certificates</Typography>
                  </div>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                  <LockResetIcon color="primary" />
                  <Typography variant="h6">Change Password</Typography>
                </Stack>
                <Stack spacing={2}>
                  <TextField
                    type="password"
                    size="small"
                    label="Current Password"
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  />
                  <TextField
                    type="password"
                    size="small"
                    label="New Password (min 8 chars)"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  />
                  <Button
                    variant="contained"
                    disabled={!pwdForm.currentPassword || pwdForm.newPassword.length < 8 || pwdMutation.isPending}
                    onClick={() => pwdMutation.mutate(pwdForm)}
                  >
                    Update Password
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>My Enrolled Courses</Typography>
              {(enrollments?.content || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  You are not enrolled in any courses yet.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {enrollments.content.map((e) => (
                    <Card key={e.id} variant="outlined">
                      <CardContent>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {e.courseCode} - {e.courseName}
                          </Typography>
                          <Chip label={e.status} size="small" color={e.status === 'COMPLETED' ? 'success' : 'primary'} />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          Completion: {Number(e.completionPercentage || 0).toFixed(0)}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={Number(e.completionPercentage || 0)}
                          sx={{ mt: 0.5, height: 8, borderRadius: 4 }}
                        />
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}
