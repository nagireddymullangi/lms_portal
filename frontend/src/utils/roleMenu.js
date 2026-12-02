import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import QuizIcon from '@mui/icons-material/Quiz';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import InsightsIcon from '@mui/icons-material/Insights';
import WorkIcon from '@mui/icons-material/Work';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

export const ROLE_MENUS = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER', 'HR_MANAGER'] },
  { label: 'Users', path: '/users', icon: <PeopleIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER'] },
  { label: 'Courses', path: '/courses', icon: <MenuBookIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'] },
  { label: 'Live Sessions', path: '/content', icon: <VideoLibraryIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'] },
  { label: 'Assessments', path: '/assessments', icon: <QuizIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'] },
  { label: 'Certificates', path: '/certificates', icon: <WorkspacePremiumIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'] },
  { label: 'Analytics', path: '/analytics', icon: <InsightsIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER', 'TRAINER'] },
  { label: 'Placements', path: '/placements', icon: <WorkIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER', 'LEARNER'] },
  { label: 'AI Assistant', path: '/ai-assistant', icon: <SmartToyIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER', 'HR_MANAGER'] },
  { label: 'Governance', path: '/governance', icon: <AdminPanelSettingsIcon />, roles: ['SUPER_ADMIN', 'ORG_ADMIN'] },
];
