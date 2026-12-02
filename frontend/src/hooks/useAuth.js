import { useSelector } from 'react-redux';

export function useAuth() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const roles = user?.roles || [];

  const hasRole = (allowedRoles = []) => {
    if (!allowedRoles.length) return true;
    return roles.some((r) => allowedRoles.includes(r));
  };

  const primaryRole = roles[0] || 'LEARNER';

  return { user, isAuthenticated, roles, primaryRole, hasRole };
}
