import React, { useState } from 'react';
import {
  Card, Chip, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { governanceApi } from '../services/lmsService';
import { useAuth } from '../hooks/useAuth';
import PageHeader from '../components/PageHeader';

export default function GovernancePage() {
  const { hasRole } = useAuth();
  const isSuperAdmin = hasRole(['SUPER_ADMIN']);
  const [tab, setTab] = useState(0);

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

  return (
    <>
      <PageHeader
        title="Governance & Audit Trail"
        subtitle="Security activity logs and multi-tenant organization directory"
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Audit Logs" />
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

      {tab === 1 && isSuperAdmin && (
        <Card>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Tenant Code</TableCell>
                  <TableCell>Organization Name</TableCell>
                  <TableCell>Contact Email</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(orgData?.content || []).map((org) => (
                  <TableRow key={org.id} hover>
                    <TableCell>{org.tenantCode}</TableCell>
                    <TableCell>{org.name}</TableCell>
                    <TableCell>{org.contactEmail}</TableCell>
                    <TableCell><Chip label={org.active ? 'ACTIVE' : 'INACTIVE'} color={org.active ? 'success' : 'default'} size="small" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
    </>
  );
}
