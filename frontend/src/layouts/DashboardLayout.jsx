import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar, Badge, Box, Button, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, Popover, Stack, Toolbar, Typography, Avatar, Chip, Tooltip, Divider, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import LogoutIcon from '@mui/icons-material/Logout';
import SchoolIcon from '@mui/icons-material/School';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { logout } from '../redux/authSlice';
import { toggleTheme } from '../redux/uiSlice';
import { useAuth } from '../hooks/useAuth';
import { ROLE_MENUS } from '../utils/roleMenu';
import { notificationApi } from '../services/lmsService';

const DRAWER_WIDTH = 250;

export default function DashboardLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const themeMode = useSelector((state) => state.ui.themeMode);
  const { user, primaryRole, hasRole, businessVertical, learnerLabel } = useAuth();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-notifications-count'],
    queryFn: notificationApi.unreadCount,
    refetchInterval: 30000,
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications-list'],
    queryFn: () => notificationApi.list({ size: 10 }),
    enabled: Boolean(notifAnchor),
  });

  const markReadMutation = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-list'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-list'] });
    },
  });

  const visibleMenus = ROLE_MENUS.filter((m) => hasRole(m.roles));

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ gap: 1.5, px: 2.5 }}>
        <SchoolIcon color="primary" />
        <Typography variant="h6" noWrap fontWeight={800} className="lms-gradient-text">
          Enterprise LMS
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {visibleMenus.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.path}
              selected={active}
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                borderRadius: 2.5,
                mb: 0.5,
                transition: 'all 0.16s ease',
                '&.Mui-selected': {
                  background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)',
                  color: '#fff',
                  boxShadow: '0 6px 16px -4px rgba(99, 102, 241, 0.45)',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                  '&:hover': { background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} />
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
          {user?.organizationName || 'Enterprise LMS'} • {businessVertical.name}
        </Typography>
        <Chip
          label={`${primaryRole.replace('_', ' ')} (${learnerLabel})`}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ width: '100%' }}
        />
      </Box>
    </Box>
  );

  return (
    <Box
      className={themeMode === 'dark' ? 'lms-aurora-dark' : 'lms-aurora-light'}
      sx={{ display: 'flex', minHeight: '100vh' }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="subtitle1" fontWeight={600} sx={{ flexGrow: 1 }}>
            AI-Powered Learning Management System
          </Typography>
          <Tooltip title="Notifications">
            <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ mr: 0.5 }}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          <Popover
            open={Boolean(notifAnchor)}
            anchorEl={notifAnchor}
            onClose={() => setNotifAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Box sx={{ width: 340, maxHeight: 400, overflowY: 'auto', p: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle1" fontWeight={700}>Notifications</Typography>
                <Button size="small" startIcon={<DoneAllIcon />} onClick={() => markAllMutation.mutate()}>
                  Mark all read
                </Button>
              </Stack>
              <Divider sx={{ mb: 1 }} />
              {(notifData?.content || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                  No notifications yet.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {notifData.content.map((n) => (
                    <ListItemButton
                      key={n.id}
                      onClick={() => !n.read && markReadMutation.mutate(n.id)}
                      sx={{
                        borderRadius: 1,
                        mb: 0.5,
                        bgcolor: n.read ? 'transparent' : 'action.selected',
                      }}
                    >
                      <ListItemText
                        primary={n.title}
                        secondary={n.message}
                        primaryTypographyProps={{ fontWeight: n.read ? 400 : 700, fontSize: 13 }}
                        secondaryTypographyProps={{ fontSize: 12 }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </Box>
          </Popover>

          <Tooltip title="Toggle Dark/Light Theme">
            <IconButton onClick={() => dispatch(toggleTheme())} sx={{ mr: 1 }}>
              {themeMode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="My Profile & Settings">
            <IconButton onClick={() => navigate('/profile')} sx={{ p: 0.5, mr: 0.5 }}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
                {user?.fullName?.[0] || 'U'}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Typography
            variant="body2"
            onClick={() => navigate('/profile')}
            sx={{ display: { xs: 'none', sm: 'block' }, mr: 1.5, cursor: 'pointer' }}
          >
            {user?.fullName}
          </Typography>
          <Tooltip title="Sign Out">
            <IconButton color="error" onClick={() => { dispatch(logout()); navigate('/login'); }}>
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          sx={{
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: 1,
              borderColor: 'divider',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        className="lms-page-enter"
        sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, mt: 8, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
