import { createSlice } from '@reduxjs/toolkit';

const storedAuth = (() => {
  try {
    return JSON.parse(localStorage.getItem('lms_auth')) || null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedAuth?.user || null,
    accessToken: storedAuth?.accessToken || null,
    refreshToken: storedAuth?.refreshToken || null,
    isAuthenticated: Boolean(storedAuth?.accessToken),
  },
  reducers: {
    setCredentials: (state, action) => {
      const {
        accessToken, refreshToken, userId, organizationId,
        organizationName, businessVertical, learnerLabel, email, fullName, roles,
      } = action.payload;
      const user = {
        userId,
        organizationId,
        organizationName: organizationName || 'Enterprise LMS',
        businessVertical: businessVertical || 'IT_COMPANIES',
        learnerLabel: learnerLabel || 'Employee',
        email,
        fullName,
        roles: Array.from(roles || []),
      };
      state.user = user;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.isAuthenticated = true;
      localStorage.setItem('lms_auth', JSON.stringify({ user, accessToken, refreshToken }));
    },
    updateTenantVertical: (state, action) => {
      if (state.user) {
        state.user.businessVertical = action.payload.businessVertical;
        state.user.learnerLabel = action.payload.learnerLabel;
        localStorage.setItem(
          'lms_auth',
          JSON.stringify({ user: state.user, accessToken: state.accessToken, refreshToken: state.refreshToken })
        );
      }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('lms_auth');
    },
  },
});

export const { setCredentials, updateTenantVertical, logout } = authSlice.actions;
export default authSlice.reducer;
