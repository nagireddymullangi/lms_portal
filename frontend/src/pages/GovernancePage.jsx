import React, { useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, MenuItem, Snackbar, Stack, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { governanceApi } from '../services/lmsService';
import { updateTenantVertical } from '../redux/authSlice';
import { useAuth } from '../hooks/useAuth';
import { BUSINESS_VERTICALS } from '../utils/verticals';
import PageHeader from '../components/PageHeader';

export default function GovernancePage() {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { hasRole, businessVertical, learnerLabel } = useAuth();
  const isSuperAdmin = hasRole(['SUPER_ADMIN']);
  const [tab, setTab] = useState(0);
  const [orgOpen, setOrgOpen] = useState(false);
  const [orgForm, setOrgForm] = useState({
    tenantCode: '',
    name: '',
    contactEmail: '',
    orgType: 'ENTERPRISE',
    businessVertical: 'IT_COMPANIES',
  });
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const { data: auditData } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: governanceApi.auditLogs,
    placeholderData: { content: [] },
  });

  const { data: orgData } = useQuery({
    queryKey: ['organizations'],
    queryFn: governanceApi.organizations,
    enabled: isSuperAdmin,
    placeholderData: { content: [] },
  });

  const createOrgMutation = useMutation({
    mutationFn: governanceApi.createOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      setOrgOpen(false);
      setOrgForm({ tenantCode: '', name: '', contactEmail: '', orgType: 'ENTERPRISE', businessVertical: 'IT_COMPANIES' });
      setToast({ open: true, severity: 'success', message: 'Organization created!' });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to create organization' }),
  });

  const verticalMutation = useMutation({
    mutationFn: ({ vertical, label }) => governanceApi.updateVertical(vertical, label),
    onSuccess: (org) => {
      dispatch(updateTenantVertical({
        businessVertical: org.businessVertical,
        learnerLabel: org.learnerLabel,
      }));
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      setToast({ open: true, severity: 'success', message: `Active vertical switched to ${org.businessVertical} (${org.learnerLabel})` });
    },
    onError: (err) => setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to update vertical' }),
  });

  return (
    <>
      <PageHeader
        title="Governance & Multi-Vertical SaaS"
        subtitle={`Active Vertical: ${businessVertical.name} • Dynamic Learner Label: ${learnerLabel}`}
        action={
          isSuperAdmin && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOrgOpen(true)}>
              Add Organization
            </Button>
          )
        }
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Audit Logs" />
        <Tab label="Business Verticals" />
        {isSuperAdmin && <Tab label="Organizations" />}
      </Tabs>

      {tab === 0 && (
        <Card>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Time</TableCell>
                  <TableCell>Module</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Actor</TableCell>
                  <TableCell>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(auditData?.content || []).map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>{log.eventTime ? new Date(log.eventTime).toLocaleString() : '-'}</TableCell>
                    <TableCell><Chip label={log.module} size="small" /></TableCell>
                    <TableCell><Chip label={log.action} size="small" color="primary" variant="outlined" /></TableCell>
                    <TableCell>{log.actorEmail || log.actorId || 'System'}</TableCell>
                    <TableCell>{log.details || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {tab === 1 && (
        <Grid container spacing={2.5}>
          {BUSINESS_VERTICALS.map((v) => {
            const active = businessVertical.key === v.key;
            return (
              <Grid item xs={12} md={6} key={v.key}>
                <Card sx={{ height: '100%', borderColor: active ? 'primary.main' : undefined }}>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="h6">{v.name}</Typography>
                      <Chip
                        label={`Label: ${v.learnerLabel}`}
                        color={active ? 'primary' : 'default'}
                        size="small"
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {v.workflowFocus}
                    </Typography>
                    <Box>
                      <Button
                        size="small"
                        variant={active ? 'outlined' : 'contained'}
                        startIcon={active ? <CheckCircleIcon /> : null}
                        disabled={active || verticalMutation.isPending}
                        onClick={() => verticalMutation.mutate({ vertical: v.key, label: v.learnerLabel })}
                      >
                        {active ? 'Active Vertical' : 'Activate Vertical'}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {tab === 2 && isSuperAdmin && (
        <Card>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Tenant Code</TableCell>
                  <TableCell>Organization Name</TableCell>
                  <TableCell>Vertical</TableCell>
                  <TableCell>Learner Label</TableCell>
                  <TableCell>Contact Email</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(orgData?.content || []).map((org) => (
                  <TableRow key={org.id} hover>
                    <TableCell>{org.tenantCode}</TableCell>
                    <TableCell>{org.name}</TableCell>
                    <TableCell><Chip label={org.businessVertical || 'IT_COMPANIES'} size="small" /></TableCell>
                    <TableCell><Chip label={org.learnerLabel || 'Employee'} size="small" color="primary" variant="outlined" /></TableCell>
                    <TableCell>{org.contactEmail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <Dialog open={orgOpen} onClose={() => setOrgOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Tenant Organization</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Tenant Code (e.g. ACME-02)" value={orgForm.tenantCode} onChange={(e) => setOrgForm({ ...orgForm, tenantCode: e.target.value })} required />
            <TextField label="Organization Name" value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} required />
            <TextField label="Contact Email" value={orgForm.contactEmail} onChange={(e) => setOrgForm({ ...orgForm, contactEmail: e.target.value })} required />
            <TextField select label="Business Vertical" value={orgForm.businessVertical} onChange={(e) => setOrgForm({ ...orgForm, businessVertical: e.target.value })}>
              {BUSINESS_VERTICALS.map((v) => (
                <MenuItem key={v.key} value={v.key}>{v.name} ({v.learnerLabel})</MenuItem>
              ))}
            </TextField>
            <TextField select label="Organization Type" value={orgForm.orgType} onChange={(e) => setOrgForm({ ...orgForm, orgType: e.target.value })}>
              {['ENTERPRISE', 'COLLEGE', 'INSTITUTE', 'HR_ORG'].map((t) => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrgOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!orgForm.tenantCode || !orgForm.name || !orgForm.contactEmail || createOrgMutation.isPending}
            onClick={() => createOrgMutation.mutate(orgForm)}
          >
            Create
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
