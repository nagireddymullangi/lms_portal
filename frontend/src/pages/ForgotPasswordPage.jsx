import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, Link, Stack, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { authApi } from '../services/lmsService';

export default function ForgotPasswordPage() {
  const [status, setStatus] = useState('');

  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: Yup.object({ email: Yup.string().email('Valid email required').required('Required') }),
    onSubmit: async ({ email }) => {
      await authApi.forgotPassword(email);
      setStatus('If your email is registered, password reset instructions have been sent.');
    },
  });

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', bgcolor: 'background.default' }}>
      <Container maxWidth="xs">
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>Forgot Password</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter your account email to receive a password reset token.
            </Typography>
            {status && <Alert severity="success" sx={{ mb: 2 }}>{status}</Alert>}
            <form onSubmit={formik.handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                />
                <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                  Send Reset Link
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
