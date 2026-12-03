import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Card, CardContent, Chip, Grid, LinearProgress, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import WorkIcon from '@mui/icons-material/Work';
import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import QuizIcon from '@mui/icons-material/Quiz';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GradeIcon from '@mui/icons-material/Grade';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar,
} from 'recharts';
import {
  aiApi, analyticsApi, assessmentApi, certificateApi, courseApi, governanceApi, placementApi, sessionApi,
} from '../services/lmsService';
import { downloadAuthenticatedFile } from '../utils/download';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, primaryRole, learnerLabel, learnerLabelPlural, businessVertical } = useAuth();

  const isLearner = primaryRole === 'LEARNER';
  const isTrainer = primaryRole === 'TRAINER';
  const isHr = primaryRole === 'HR_MANAGER';
  const isAdmin = !isLearner && !isTrainer && !isHr;

  const { data: analytics = {} } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: analyticsApi.dashboard,
    enabled: !isLearner,
    placeholderData: {
      totalCourses: 0,
      activeLearners: 0,
      averageCompletionPercentage: 0,
      certificatesIssued: 0,
      placementPercentage: 0,
      monthlyEnrollments: [],
      departmentProgress: [],
    },
  });

  // Learner queries
  const { data: myEnrollments } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: courseApi.myEnrollments,
    enabled: isLearner,
    placeholderData: { content: [] },
  });
  const { data: myCerts } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: certificateApi.myCertificates,
    enabled: isLearner,
    placeholderData: { content: [] },
  });
  const { data: mySubmissions } = useQuery({
    queryKey: ['my-submissions'],
    queryFn: assessmentApi.mySubmissions,
    enabled: isLearner,
    placeholderData: { content: [] },
  });
  const { data: skillGap } = useQuery({
    queryKey: ['ai-skill-gap'],
    queryFn: aiApi.skillGap,
    enabled: isLearner,
    placeholderData: { skills: [], aiSummary: '' },
  });

  // Trainer & Learner shared query
  const { data: sessions } = useQuery({
    queryKey: ['live-sessions'],
    queryFn: sessionApi.list,
    enabled: isLearner || isTrainer,
    placeholderData: { content: [] },
  });

  // Trainer query
  const { data: pendingEvals = [] } = useQuery({
    queryKey: ['pending-evaluations'],
    queryFn: assessmentApi.pendingEvaluations,
    enabled: isTrainer,
  });

  // HR queries
  const { data: jobs } = useQuery({
    queryKey: ['placement-jobs'],
    queryFn: placementApi.jobs,
    enabled: isHr,
    placeholderData: { content: [] },
  });
  const { data: placements } = useQuery({
    queryKey: ['placements'],
    queryFn: placementApi.placements,
    enabled: isHr,
    placeholderData: { content: [] },
  });

  // Admin query
  const { data: auditLogs } = useQuery({
    queryKey: ['audit-logs-preview'],
    queryFn: governanceApi.auditLogs,
    enabled: isAdmin,
    placeholderData: { content: [] },
  });

  if (isLearner) {
    const enrollList = myEnrollments?.content || [];
    const avgPct = enrollList.length
      ? Math.round(enrollList.reduce((acc, e) => acc + Number(e.completionPercentage || 0), 0) / enrollList.length)
      : 0;

    return (
      <>
        <PageHeader
          title={`My ${learnerLabel} Dashboard`}
          subtitle={`Welcome back, ${user?.fullName || learnerLabel} (${businessVertical.name}) — Continue your courses, track skills, and earn certificates`}
          action={
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<AutoAwesomeIcon />} onClick={() => navigate('/ai-assistant')}>
                AI Study Plan
              </Button>
              <Button variant="contained" startIcon={<MenuBookIcon />} onClick={() => navigate('/courses')}>
                Browse Catalog
              </Button>
            </Stack>
          }
        />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Enrolled Courses" value={enrollList.length} subtitle="Active Curriculum" icon={<MenuBookIcon />} color="#6366F1" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Average Progress" value={`${avgPct}%`} subtitle="Across Enrolled Courses" icon={<CheckCircleIcon />} color="#10B981" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Certificates Earned" value={myCerts?.content?.length || 0} subtitle="QR-Verified PDFs" icon={<WorkspacePremiumIcon />} color="#F59E0B" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Assessments Taken" value={mySubmissions?.content?.length || 0} subtitle="Quizzes & Evaluations" icon={<QuizIcon />} color="#38BDF8" />
          </Grid>
        </Grid>

        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={7}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Continue Learning</Typography>
                {enrollList.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    You have not enrolled in any courses yet. Visit the Course Catalog to begin!
                  </Typography>
                ) : (
                  <Stack spacing={2}>
                    {enrollList.map((e) => (
                      <Card key={e.id} variant="outlined">
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                            <Box>
                              <Typography variant="subtitle1" fontWeight={700}>{e.courseName}</Typography>
                              <Typography variant="caption" color="text.secondary">{e.courseCode} • {e.status}</Typography>
                            </Box>
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<PlayArrowIcon />}
                              onClick={() => navigate(`/courses/${e.courseId}`)}
                            >
                              Resume
                            </Button>
                          </Stack>
                          <LinearProgress variant="determinate" value={Number(e.completionPercentage || 0)} sx={{ height: 8, borderRadius: 4 }} />
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Stack spacing={2.5}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="h6">Skill Gap Snapshot</Typography>
                    <Button size="small" onClick={() => navigate('/ai-assistant')}>Open AI Tutor</Button>
                  </Stack>
                  {(skillGap?.skills || []).length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No skill gaps recorded yet.</Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {skillGap.skills.slice(0, 3).map((s) => (
                        <Box key={s.skillName}>
                          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                            <Typography variant="body2" fontWeight={600}>{s.skillName}</Typography>
                            <Typography variant="caption" color="text.secondary">Gap: {s.gapScore}</Typography>
                          </Stack>
                          <LinearProgress variant="determinate" value={(s.currentLevel / s.requiredLevel) * 100} />
                        </Box>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="h6">Upcoming Live Sessions</Typography>
                    <Button size="small" onClick={() => navigate('/content')}>View All</Button>
                  </Stack>
                  {(sessions?.content || []).length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No upcoming live sessions.</Typography>
                  ) : (
                    <Stack spacing={1}>
                      {sessions.content.slice(0, 3).map((s) => (
                        <Box key={s.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                          <Typography variant="subtitle2" fontWeight={700}>{s.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {s.platform} • {s.startDate ? new Date(s.startDate).toLocaleString() : 'Scheduled'}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </>
    );
  }

  if (isTrainer) {
    return (
      <>
        <PageHeader
          title="Trainer Command Center"
          subtitle={`Welcome back, ${user?.fullName || 'Trainer'} — Manage courses, evaluate submissions, and host live classes`}
          action={
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<VideoCallIcon />} onClick={() => navigate('/content')}>
                Live Sessions
              </Button>
              <Button variant="contained" startIcon={<MenuBookIcon />} onClick={() => navigate('/courses')}>
                Manage Courses
              </Button>
            </Stack>
          }
        />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Published Courses" value={analytics?.totalCourses ?? 0} subtitle="Catalog Modules" icon={<MenuBookIcon />} color="#6366F1" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Pending Evaluations" value={pendingEvals.length} subtitle="Needs Manual Grading" icon={<GradeIcon />} color="#F59E0B" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Live Sessions" value={sessions?.content?.length || 0} subtitle="Zoom & MS Teams" icon={<VideoCallIcon />} color="#38BDF8" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Avg Completion" value={`${analytics?.averageCompletionPercentage ?? 0}%`} subtitle="Learner Progress" icon={<CheckCircleIcon />} color="#10B981" />
          </Grid>
        </Grid>

        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={6}>
            <Card sx={{ height: 360 }}>
              <CardContent sx={{ height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="h6">Pending Assessment Evaluations</Typography>
                  <Button size="small" onClick={() => navigate('/assessments')}>Grade Now</Button>
                </Stack>
                {pendingEvals.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">All learner submissions have been graded!</Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Learner</TableCell>
                          <TableCell>Assessment</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {pendingEvals.slice(0, 5).map((s) => (
                          <TableRow key={s.id}>
                            <TableCell>{s.learnerName}</TableCell>
                            <TableCell>{s.assessmentTitle}</TableCell>
                            <TableCell><Chip label="PENDING" color="warning" size="small" /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={6}>
            <Card sx={{ height: 360 }}>
              <CardContent sx={{ height: '100%' }}>
                <Typography variant="h6" gutterBottom>Learner Enrollment & Completion Trend</Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={analytics?.monthlyEnrollments ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="enrollments" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="completions" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </>
    );
  }

  if (isHr) {
    const jobList = jobs?.content || [];
    const placementList = placements?.content || [];
    return (
      <>
        <PageHeader
          title="HR & Talent Effectiveness Dashboard"
          subtitle={`Welcome back, ${user?.fullName || 'HR Lead'} — Monitor workforce upskilling, job requisitions, and candidate offers`}
          action={
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<BusinessCenterIcon />} onClick={() => navigate('/placements')}>
                Manage Placements
              </Button>
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={() => downloadAuthenticatedFile('/analytics/export/course-completion', 'course-completion-report.csv')}
              >
                Export CSV
              </Button>
            </Stack>
          }
        />

        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Active Workforce" value={analytics?.activeLearners ?? 0} subtitle="Enrolled Employees" icon={<PeopleIcon />} color="#6366F1" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Open Job Requisitions" value={jobList.length} subtitle="Partner Employers" icon={<BusinessCenterIcon />} color="#38BDF8" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Placement Pipeline" value={placementList.length} subtitle="Active Candidates" icon={<WorkIcon />} color="#EC4899" />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard title="Placement Rate" value={`${analytics?.placementPercentage ?? 0}%`} subtitle="Accepted & Joined" icon={<CheckCircleIcon />} color="#10B981" />
          </Grid>
        </Grid>

        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={7}>
            <Card sx={{ height: 360 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="h6">Recent Candidate Placements</Typography>
                  <Button size="small" onClick={() => navigate('/placements')}>View Pipeline</Button>
                </Stack>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Candidate</TableCell>
                        <TableCell>Company</TableCell>
                        <TableCell>Role</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {placementList.slice(0, 6).map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>{p.candidateName}</TableCell>
                          <TableCell>{p.companyName}</TableCell>
                          <TableCell>{p.jobTitle}</TableCell>
                          <TableCell><Chip label={p.placementStatus} size="small" color="primary" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Card sx={{ height: 360 }}>
              <CardContent sx={{ height: '100%' }}>
                <Typography variant="h6" gutterBottom>Department Upskilling Progress (%)</Typography>
                <ResponsiveContainer width="100%" height="85%">
                  <BarChart data={analytics?.departmentProgress ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="department" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completion" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </>
    );
  }

  // SUPER_ADMIN / ORG_ADMIN Dashboard
  return (
    <>
      <PageHeader
        title="Enterprise Admin Dashboard"
        subtitle={`Welcome back, ${user?.fullName || 'Administrator'} — Organization-wide learning, compliance, and placement telemetry`}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<AdminPanelSettingsIcon />} onClick={() => navigate('/governance')}>
              Governance
            </Button>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={() => downloadAuthenticatedFile('/analytics/export/course-completion', 'course-completion-report.csv')}
            >
              Export Report
            </Button>
          </Stack>
        }
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Total Courses" value={analytics?.totalCourses ?? 0} subtitle="Published & Active" icon={<MenuBookIcon />} color="#6366F1" />
        </Grid>
          <Grid item xs={12} sm={6} lg={2.4}>
            <StatCard title={`Active ${learnerLabelPlural}`} value={analytics?.activeLearners ?? 0} subtitle={businessVertical.name} icon={<PeopleIcon />} color="#10B981" />
          </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Completion Rate" value={`${analytics?.averageCompletionPercentage ?? 0}%`} subtitle="Avg. Course Progress" icon={<CheckCircleIcon />} color="#8B5CF6" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Certificates Issued" value={analytics?.certificatesIssued ?? 0} subtitle="QR Verified PDFs" icon={<WorkspacePremiumIcon />} color="#F59E0B" />
        </Grid>
        <Grid item xs={12} sm={6} lg={2.4}>
          <StatCard title="Placement Rate" value={`${analytics?.placementPercentage ?? 0}%`} subtitle="Offers & Joined" icon={<WorkIcon />} color="#EC4899" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: 350 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>Monthly Enrollments vs Completions</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={analytics?.monthlyEnrollments ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="enrollments" stroke="#6366F1" fill="#6366F1" fillOpacity={0.22} />
                  <Area type="monotone" dataKey="completions" stroke="#10B981" fill="#10B981" fillOpacity={0.22} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ height: 350 }}>
            <CardContent sx={{ height: '100%' }}>
              <Typography variant="h6" gutterBottom>Department Training Completion (%)</Typography>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={analytics?.departmentProgress ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="completion" fill="#6366F1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="h6">Recent Security & Activity Audit Logs</Typography>
            <Button size="small" onClick={() => navigate('/governance')}>View All Logs</Button>
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Time</TableCell>
                  <TableCell>Module</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Actor</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(auditLogs?.content || []).slice(0, 5).map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>{log.eventTime ? new Date(log.eventTime).toLocaleString() : '-'}</TableCell>
                    <TableCell><Chip label={log.module} size="small" /></TableCell>
                    <TableCell><Chip label={log.action} size="small" color="primary" variant="outlined" /></TableCell>
                    <TableCell>{log.actorEmail || log.actorId || 'System'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
}
