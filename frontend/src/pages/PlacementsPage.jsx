import React, { useState } from 'react';
import {
  Alert, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import EditIcon from '@mui/icons-material/Edit';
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
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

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

  return (
    <>
      <PageHeader
        title="Placement Tracking"
        subtitle="Employer database, open job requisitions, interviews, and candidate offers"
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
                    {isHrOrAdmin && <TableCell align="right">Manage</TableCell>}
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
                      {isHrOrAdmin && (
                        <TableCell align="right">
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
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={Boolean(editTarget)} onClose={() => setEditTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Update Placement: {editTarget?.candidateName}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label="Placement Status"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
            >
              {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
            <TextField
              label="Offered CTC"
              value={editForm.offeredCtc}
              onChange={(e) => setEditForm({ ...editForm, offeredCtc: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTarget(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => statusMutation.mutate({ id: editTarget.id, ...editForm })}
          >
            Save
          </Button>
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
