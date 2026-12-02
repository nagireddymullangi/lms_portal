import React from 'react';
import { Card, CardContent, Grid, Typography, Button } from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import WorkIcon from '@mui/icons-material/Work';
import DownloadIcon from '@mui/icons-material/Download';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar,
} from 'recharts';
import { analyticsApi } from '../services/lmsService';
import { downloadAuthenticatedFile } from '../utils/download';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const { user, primaryRole } = useAuth();
  const { data } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: analyticsApi.dashboard,
    placeholderData: {
      totalCourses: 18,
      activeLearners: 420,
      averageCompletionPercentage: 78.5,
      certificatesIssued: 164,
      placementPercentage: 84.0,
      monthlyEnrollments: [
        { month: 'Jul', enrollments: 120, completions: 84 },
        { month: 'Aug', enrollments: 156, completions: 112 },
        { month: 'Sep', enrollments: 190, completions: 145 },
        { month: 'Oct', enrollments: 215, completions: 168 },
        { month: 'Nov', enrollments: 248, completions: 196 },
        { month: 'Dec', enrollments: 275, completions: 220 },
      ],
      departmentProgress: [
        { department: 'Engineering', completion: 82 },
        { department: 'Cloud & DevOps', completion: 76 },
        { department: 'AI & Data', completion: 88 },
        { department: 'HR & L&D', completion: 91 },
      ],
    },
  });

  const dashboardTitle =
    primaryRole === 'TRAINER'
      ? 'Trainer Command Center'
      : primaryRole === 'LEARNER'
      ? 'My Learning Dashboard'
      : primaryRole === 'HR_MANAGER'
      ? 'HR & Talent Effectiveness Dashboard'
      : 'Enterprise Admin Dashboard';

  return (
    <>
      <PageHeader
        title={dashboardTitle}
        subtitle={`Welcome back, ${user?.fullName || 'User'} — Real-time organization training & placement insights`}
        action={
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() =>
              downloadAuthenticatedFile('/analytics/export/course-completion', 'course-completion-report.csv')
            }
          >
            Export Report
          </Button>
        }
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Total Courses" value={data.totalCourses} subtitle="Published & Active" icon={<MenuBookIcon />} color="#3B82F6" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Active Learners" value={data.activeLearners} subtitle="Across Branches" icon={<PeopleIcon />} color="#10B981" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Completion Rate" value={`${data.averageCompletionPercentage}%`} subtitle="Avg. Course Progress" icon={<CheckCircleIcon />} color="#8B5CF6" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Certificates Issued" value={data.certificatesIssued} subtitle="QR Verified PDFs" icon={<WorkspacePremiumIcon />} color="#F59E0B" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Placement Rate" value={`${data.placementPercentage}%`} subtitle="Offers & Joined" icon={<WorkIcon />} color="#EC4899" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>Monthly Enrollments vs Completions</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={data.monthlyEnrollments}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="enrollments" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="completions" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>Department Training Completion (%)</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={data.departmentProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="completion" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
