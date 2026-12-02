import React from 'react';
import { Card, CardContent, Grid, Typography, Button } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../services/lmsService';
import { downloadAuthenticatedFile } from '../utils/download';
import PageHeader from '../components/PageHeader';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: analyticsApi.dashboard,
    placeholderData: {
      averageCompletionPercentage: 0,
      placementPercentage: 0,
      departmentProgress: [],
    },
  });

  const completedPct = Number(data?.averageCompletionPercentage || 0);
  const remainingPct = Math.max(0, 100 - completedPct);

  const completionDoughnut = {
    labels: ['Completed (%)', 'Remaining (%)'],
    datasets: [
      {
        data: [completedPct, remainingPct],
        backgroundColor: ['#10B981', '#64748B'],
        borderWidth: 0,
      },
    ],
  };

  const deptList = data?.departmentProgress || [];
  const departmentBar = {
    labels: deptList.map((d) => d.department),
    datasets: [
      {
        label: 'Department Completion (%)',
        data: deptList.map((d) => d.completion),
        backgroundColor: '#3B82F6',
        borderRadius: 6,
      },
    ],
  };

  return (
    <>
      <PageHeader
        title="Analytics & Reports"
        subtitle="Live course completion, department progress, and exportable compliance reports"
        action={
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() =>
              downloadAuthenticatedFile('/analytics/export/course-completion', 'course-completion-report.csv')
            }
          >
            Export CSV Report
          </Button>
        }
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h6" gutterBottom alignSelf="flex-start">
                Overall Course Completion Rate
              </Typography>
              <div style={{ width: '240px', height: '240px', marginTop: 12 }}>
                <Doughnut data={completionDoughnut} />
              </div>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                Department Completion Progress (%)
              </Typography>
              <div style={{ height: '270px' }}>
                <Bar data={departmentBar} options={{ maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }} />
              </div>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
