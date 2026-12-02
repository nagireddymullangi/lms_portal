import React, { useState } from 'react';
import {
  Alert, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, MenuItem, Snackbar, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../services/lmsService';
import PageHeader from '../components/PageHeader';

const ROLES = ['LEARNER', 'TRAINER', 'HR_MANAGER', 'ORG_ADMIN', 'SUPER_ADMIN'];
const EMPTY_FORM = { firstName: '', lastName: '', email: '', department: '', designation: '', password: '', roles: ['LEARNER'] };

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toast, setToast] = useState({ open: false, severity: 'success', message: '' });

  const { data } = useQuery({
    queryKey: ['users', search],
    queryFn: () => userApi.search({ search: search || undefined, size: 25 }),
    placeholderData: { content: [] },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editingUser ? userApi.update(editingUser.id, payload) : userApi.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setOpen(false);
      setEditingUser(null);
      setForm(EMPTY_FORM);
      setToast({ open: true, severity: 'success', message: editingUser ? 'User updated.' : 'User created.' });
    },
    onError: (err) => {
      setToast({ open: true, severity: 'error', message: err?.response?.data?.message || 'Failed to save user.' });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, active }) => (active ? userApi.deactivate(id) : userApi.activate(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: userApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setToast({ open: true, severity: 'info', message: 'User deleted.' });
    },
  });

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setForm({
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      email: u.email || '',
      department: u.department || '',
      designation: u.designation || '',
      password: '',
      roles: u.roles && u.roles.length > 0 ? u.roles : ['LEARNER'],
    });
    setOpen(true);
  };

  return (
    <>
      <PageHeader
        title="User Management"
        subtitle="Manage employees, students, trainers, and organization administrators"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            Add User
          </Button>
        }
      />

      <Card sx={{ mb: 2.5, p: 2 }}>
        <TextField
          fullWidth
          size="small"
          label="Search by name, email, employee or student code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Roles</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data?.content || []).map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.firstName} {u.lastName}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.department || '-'}</TableCell>
                  <TableCell>
                    {(u.roles || []).map((r) => (
                      <Chip key={r} label={r} size="small" sx={{ mr: 0.5 }} />
                    ))}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={u.status}
                      size="small"
                      color={u.status === 'ACTIVE' ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit User">
                      <IconButton size="small" onClick={() => openEdit(u)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}>
                      <IconButton
                        size="small"
                        onClick={() => toggleStatusMutation.mutate({ id: u.id, active: u.status === 'ACTIVE' })}
                      >
                        {u.status === 'ACTIVE' ? <BlockIcon color="warning" /> : <CheckCircleIcon color="success" />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete User">
                      <IconButton size="small" color="error" onClick={() => deleteMutation.mutate(u.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? 'Edit User' : 'Create New User'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            <TextField label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            <TextField label="Email" value={form.email} disabled={Boolean(editingUser)} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {!editingUser && (
              <TextField
                label="Password (optional, defaults to Welcome@123)"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            )}
            <TextField
              select
              label="Role"
              value={form.roles[0] || 'LEARNER'}
              onChange={(e) => setForm({ ...form, roles: [e.target.value] })}
            >
              {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
            </TextField>
            <TextField label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <TextField label="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={saveMutation.isPending} onClick={() => saveMutation.mutate(form)}>
            {editingUser ? 'Update' : 'Create'}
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
