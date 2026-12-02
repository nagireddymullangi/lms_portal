import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, Link, Stack, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { authApi } from '../services/lmsService';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: { token: '', newPassword: '' },
    validationSchema: Yup.object({
      token: Yup.string().required('Token is required'),
      newPassword: Yup.string().min(8, 'Minimum 8 characters').required('New password is required'),
    }),
    onSubmit: async (values) => {
      setError('');
      try {
        await authApi.resetPassword(values);
        setMessage('Password reset successfully. Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to reset password');
      }
    },
  });

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', bgcolor: 'background.default' }}>
      <Container maxWidth="xs">
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>Reset Password</Typography>
            {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <form onSubmit={formik.handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Reset Token"
                  name="token"
                  value={formik.values.token}
                  onChange={formik.handleChange}
                  error={formik.touched.token && Boolean(formik.errors.token)}
                  helperText={formik.touched.token && formik.errors.token}
                />
                <TextField
                  fullWidth
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={formik.values.newPassword}
                  onChange={formik.handleChange}
                  error={formik.touched.newPassword && Boolean(formik.errors.newPassword)}
                  helperText={formik.touched.newPassword && formik.errors.newPassword}
                />
                <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                  Reset Password
                </Button>
                <Link component={RouterLink} to="/login" variant="body2" textAlign="center">
                  Back to Login
                </Link>
              </Stack>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
