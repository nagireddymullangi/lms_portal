import { useSelector } from 'react-redux';
import { getVerticalConfig } from '../utils/verticals';

export function useAuth() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const roles = user?.roles || [];

  const hasRole = (allowedRoles = []) => {
    if (!allowedRoles.length) return true;
    return roles.some((r) => allowedRoles.includes(r));
  };

  const primaryRole = roles[0] || 'LEARNER';
  const verticalConfig = getVerticalConfig(user?.businessVertical);
  const learnerLabel = user?.learnerLabel || verticalConfig.learnerLabel;
  const learnerLabelPlural = verticalConfig.learnerLabelPlural;

  return {
    user,
    isAuthenticated,
    roles,
    primaryRole,
    hasRole,
    businessVertical: verticalConfig,
    learnerLabel,
    learnerLabelPlural,
  };
}
