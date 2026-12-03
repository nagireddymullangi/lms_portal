import React, { useState } from 'react';
import {
  Alert, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, Grid, MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import BusinessIcon from '@mui/icons-material/Business';
import EventIcon from '@mui/icons-material/Event';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { placementApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';

const STATUSES = ['APPLIED', 'SHORTLISTED', 'INTERVIEWING', 'OFFERED', 'ACCEPTED', 'JOINED', 'REJECTED'];

export default function PlacementsPage() {
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const isHrOrAdmin = hasRole(['SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER']);

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ status: 'SHORTLISTED', offeredCtc: '' });
  const [companyOpen, setCompanyOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState({ name: '', industry: '', location: '', contactEmail: '' });
  const [jobOpen, setJobOpen] = useState(false);
  const [jobForm, setJobForm] = useState({ companyId: '', title: '', location: 'Remote', salaryPackage: '', positionsCount: 1, requiredSkills: '' });
  const [interviewTarget, setInterviewTarget] = useState(null);
  const [interviewForm, setInterviewForm] = useState({ roundNumber: 1, roundName: 'Technical Round 1', scheduledAt: '', interviewerName: '' });
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const { data: companies } = useQuery({
    queryKey: ['placement-companies'],
    queryFn: placementApi.companies,
    enabled: isHrOrAdmin,
    placeholderData: { content: [] },
  });

  const { data: jobs } = useQuery({
    queryKey: ['placement-jobs'],
    queryFn: placementApi.jobs,
    placeholderData: { content: [] },
  });

  const { data: placements } = useQuery({
    queryKey: ['placements'],
    queryFn: placementApi.placements,
    placeholderData: { content: [] },
  });

  const { data: interviews = [] } = useQuery({
    queryKey: ['placement-interviews', interviewTarget?.id],
    queryFn: () => placementApi.interviews(interviewTarget.id),
    enabled: Boolean(interviewTarget),
  });

  const applyMutation = useMutation({
    mutationFn: placementApi.apply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] });
      setToast({ open: true, severity: 'success', message: 'Application submitted!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to apply' }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, offeredCtc }) => placementApi.updateStatus(id, status, offeredCtc),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placements'] });
      setEditTarget(null);
      setToast({ open: true, severity: 'success', message: 'Placement status updated!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Update failed' }),
  });

  const createCompanyMutation = useMutation({
    mutationFn: placementApi.createCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placement-companies'] });
      setCompanyOpen(false);
      setCompanyForm({ name: '', industry: '', location: '', contactEmail: '' });
      setToast({ open: true, severity: 'success', message: 'Partner company added!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to add company' }),
  });

  const createJobMutation = useMutation({
    mutationFn: placementApi.createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placement-jobs'] });
      setJobOpen(false);
      setJobForm({ companyId: '', title: '', location: 'Remote', salaryPackage: '', positionsCount: 1, requiredSkills: '' });
      setToast({ open: true, severity: 'success', message: 'Job opening posted!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to post job' }),
  });

  const addInterviewMutation = useMutation({
    mutationFn: ({ placementId, payload }) => placementApi.addInterview(placementId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placement-interviews', interviewTarget?.id] });
      setInterviewForm({ roundNumber: (interviews.length || 0) + 2, roundName: 'Technical Round', scheduledAt: '', interviewerName: '' });
      setToast({ open: true, severity: 'success', message: 'Interview round scheduled!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to schedule interview' }),
  });

  return (
    <>
      <PageHeader
        title="Placement Tracking"
        subtitle="Employer database, open job requisitions, interviews, and candidate offers"
        action={
          isHrOrAdmin && (
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<BusinessIcon />} onClick={() => setCompanyOpen(true)}>
                Add Company
              </Button>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setJobOpen(true)}>
                Post Job
              </Button>
            </Stack>
          )
        }
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Open Job Requisitions</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Role</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Package</TableCell>
                    <TableCell>Positions</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(jobs?.content || []).map((j) => (
                    <TableRow key={j.id} hover>
                      <TableCell>{j.title}</TableCell>
                      <TableCell>{j.location}</TableCell>
                      <TableCell>{j.salaryPackage}</TableCell>
                      <TableCell>{j.positionsCount}</TableCell>
                      <TableCell><Chip label={j.status} size="small" color="success" /></TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<WorkOutlineIcon />}
                          disabled={applyMutation.isPending}
                          onClick={() => applyMutation.mutate(j.id)}
                        >
                          Apply
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Candidate Placement Pipeline</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Candidate</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Job Title</TableCell>
                    <TableCell>Offered CTC</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Manage</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(placements?.content || []).map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell>{p.candidateName}</TableCell>
                      <TableCell>{p.companyName}</TableCell>
                      <TableCell>{p.jobTitle}</TableCell>
                      <TableCell>{p.offeredCtc || '-'}</TableCell>
                      <TableCell><Chip label={p.placementStatus} size="small" color="primary" /></TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button size="small" startIcon={<EventIcon />} onClick={() => setInterviewTarget(p)}>
                            Interviews
                          </Button>
                          {isHrOrAdmin && (
                            <Button
                              size="small"
                              startIcon={<EditIcon />}
                              onClick={() => {
                                setEditTarget(p);
                                setEditForm({ status: p.placementStatus, offeredCtc: p.offeredCtc || '' });
                              }}
                            >
                              Update
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      {/* Update Status Dialog */}
      <Dialog open={Boolean(editTarget)} onClose={() => setEditTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Update Placement: {editTarget?.candidateName}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select label="Placement Status" value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
              {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
            <TextField label="Offered CTC" value={editForm.offeredCtc} onChange={(e) => setEditForm({ ...editForm, offeredCtc: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={() => statusMutation.mutate({ id: editTarget.id, ...editForm })}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Add Company Dialog */}
      <Dialog open={companyOpen} onClose={() => setCompanyOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Partner Company</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Company Name" value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} required />
            <TextField label="Industry" value={companyForm.industry} onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })} />
            <TextField label="Location" value={companyForm.location} onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })} />
            <TextField label="Contact Email" value={companyForm.contactEmail} onChange={(e) => setCompanyForm({ ...companyForm, contactEmail: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompanyOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!companyForm.name || createCompanyMutation.isPending} onClick={() => createCompanyMutation.mutate(companyForm)}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Post Job Dialog */}
      <Dialog open={jobOpen} onClose={() => setJobOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Post Job Opening</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select label="Partner Company" value={jobForm.companyId} onChange={(e) => setJobForm({ ...jobForm, companyId: Number(e.target.value) })}>
              {(companies?.content || []).map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <TextField label="Job Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required />
            <TextField label="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
            <TextField label="Salary Package" value={jobForm.salaryPackage} onChange={(e) => setJobForm({ ...jobForm, salaryPackage: e.target.value })} />
            <TextField label="Required Skills" value={jobForm.requiredSkills} onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })} />
            <TextField type="number" label="Positions" value={jobForm.positionsCount} onChange={(e) => setJobForm({ ...jobForm, positionsCount: Number(e.target.value) })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJobOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!jobForm.companyId || !jobForm.title || createJobMutation.isPending} onClick={() => createJobMutation.mutate(jobForm)}>Post Job</Button>
        </DialogActions>
      </Dialog>

      {/* Interview Rounds Dialog */}
      <Dialog open={Boolean(interviewTarget)} onClose={() => setInterviewTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Interview Rounds: {interviewTarget?.candidateName}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.5} sx={{ mb: 2 }}>
            {interviews.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No interview rounds scheduled yet.</Typography>
            ) : (
              interviews.map((r) => (
                <Card key={r.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle2">Round {r.roundNumber}: {r.roundName}</Typography>
                    <Chip label={r.result} size="small" color={r.result === 'PASSED' ? 'success' : 'primary'} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(r.scheduledAt).toLocaleString()} {r.interviewerName ? `• Interviewer: ${r.interviewerName}` : ''}
                  </Typography>
                </Card>
              ))
            )}
          </Stack>
          {isHrOrAdmin && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>Schedule New Round</Typography>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5}>
                  <TextField type="number" label="Round #" sx={{ width: 100 }} value={interviewForm.roundNumber} onChange={(e) => setInterviewForm({ ...interviewForm, roundNumber: Number(e.target.value) })} />
                  <TextField fullWidth label="Round Name" value={interviewForm.roundName} onChange={(e) => setInterviewForm({ ...interviewForm, roundName: e.target.value })} />
                </Stack>
                <TextField label="Scheduled At" type="datetime-local" InputLabelProps={{ shrink: true }} value={interviewForm.scheduledAt} onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })} />
                <TextField label="Interviewer Name" value={interviewForm.interviewerName} onChange={(e) => setInterviewForm({ ...interviewForm, interviewerName: e.target.value })} />
                <Button
                  variant="contained"
                  disabled={!interviewForm.roundName || !interviewForm.scheduledAt || addInterviewMutation.isPending}
                  onClick={() => addInterviewMutation.mutate({ placementId: interviewTarget.id, payload: interviewForm })}
                >
                  Schedule Interview
                </Button>
              </Stack>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInterviewTarget(null)}>Close</Button>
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
