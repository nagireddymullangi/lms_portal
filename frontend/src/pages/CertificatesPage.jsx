import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import VerifiedIcon from '@mui/icons-material/Verified';
import { useQuery } from '@tanstack/react-query';
import { certificateApi } from '../services/lmsService';
import { downloadAuthenticatedFile } from '../utils/download';
import PageHeader from '../components/PageHeader';

export default function CertificatesPage() {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: certificateApi.myCertificates,
    placeholderData: { content: [] },
  });

  return (
    <>
      <PageHeader
        title="My Certificates"
        subtitle="QR-verified PDF certificates earned from completed courses"
        action={
          <Button variant="outlined" startIcon={<VerifiedIcon />} onClick={() => navigate('/verify')}>
            Verify a Certificate
          </Button>
        }
      />
      <Grid container spacing={2.5}>
        {(data?.content || []).length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Complete a course and pass its final assessment to automatically generate your QR-verified certificate.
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
    </>
  );
}
