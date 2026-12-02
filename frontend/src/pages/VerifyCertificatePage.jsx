import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Stack, TextField, Typography,
} from '@mui/material';
import VerifiedIcon from '@mui/icons-material/Verified';
import SearchIcon from '@mui/icons-material/Search';
import { useQuery } from '@tanstack/react-query';
import { certificateApi } from '../services/lmsService';

export default function VerifyCertificatePage() {
  const { certificateNumber: paramNumber } = useParams();
  const navigate = useNavigate();
  const [inputNumber, setInputNumber] = useState(paramNumber || '');
  const [queryNumber, setQueryNumber] = useState(paramNumber || '');

  const { data, isError, isFetching } = useQuery({
    queryKey: ['verify-certificate', queryNumber],
    queryFn: () => certificateApi.verify(queryNumber),
    enabled: Boolean(queryNumber),
    retry: false,
  });

  const handleVerify = (e) => {
    e.preventDefault();
    if (!inputNumber.trim()) return;
    setQueryNumber(inputNumber.trim());
    navigate(`/verify/${encodeURIComponent(inputNumber.trim())}`, { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 8 }}>
      <Container maxWidth="sm">
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <VerifiedIcon color="primary" fontSize="large" />
              <Typography variant="h5" fontWeight={700}>Certificate Verification</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Verify the authenticity of any Enterprise LMS credential by entering its certificate number.
            </Typography>

            <Box component="form" onSubmit={handleVerify} sx={{ display: 'flex', gap: 1, mb: 3 }}>
              <TextField
                fullWidth
                size="small"
                label="Certificate Number (e.g. LMS-2026-...)"
                value={inputNumber}
                onChange={(e) => setInputNumber(e.target.value)}
              />
              <Button type="submit" variant="contained" startIcon={<SearchIcon />} disabled={isFetching}>
                Verify
              </Button>
            </Box>

            {isError && (
              <Alert severity="error">
                No valid certificate found for "{queryNumber}". Please check the certificate number and try again.
              </Alert>
            )}

            {data && (
              <Card variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Chip icon={<VerifiedIcon />} label="VERIFIED CREDENTIAL" color="success" size="small" />
                    <Chip label={data.status} size="small" />
                  </Stack>
                  <Typography variant="h6">{data.courseName}</Typography>
                  <Typography variant="body1" sx={{ mt: 0.5 }}>
                    Awarded to: <strong>{data.learnerName}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Certificate ID: {data.certificateNumber}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Issued: {data.issueDate} • Expires: {data.expiryDate}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Organization: {data.organizationName}
                  </Typography>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
