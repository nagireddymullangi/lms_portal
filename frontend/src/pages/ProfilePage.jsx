import React from 'react';
import {
  Avatar, Card, CardContent, Chip, Divider, Grid, LinearProgress, Stack, Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { certificateApi, courseApi } from '../services/lmsService';
import PageHeader from '../components/PageHeader';

export default function ProfilePage() {
  const { user } = useAuth();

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

  return (
    <>
      <PageHeader
        title="My Profile & Learning Portfolio"
        subtitle="Account details, active roles, course progress, and earned credentials"
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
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
    </>
  );
}
