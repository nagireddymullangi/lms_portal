import apiClient from './apiClient';

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data.data),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data),
};

export const userApi = {
  search: (params) => apiClient.get('/users', { params }).then((r) => r.data.data),
  create: (payload) => apiClient.post('/users', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.put(`/users/${id}`, payload).then((r) => r.data.data),
  activate: (id) => apiClient.patch(`/users/${id}/activate`).then((r) => r.data.data),
  deactivate: (id) => apiClient.patch(`/users/${id}/deactivate`).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/users/${id}`).then((r) => r.data),
};

export const courseApi = {
  search: (params) => apiClient.get('/courses', { params }).then((r) => r.data.data),
  create: (payload) => apiClient.post('/courses', payload).then((r) => r.data.data),
  publish: (id) => apiClient.patch(`/courses/${id}/publish`).then((r) => r.data.data),
  archive: (id) => apiClient.patch(`/courses/${id}/archive`).then((r) => r.data.data),
  enroll: (courseId) => apiClient.post(`/courses/${courseId}/enroll`).then((r) => r.data.data),
  myEnrollments: () => apiClient.get('/courses/my-enrollments').then((r) => r.data.data),
  contents: (courseId) => apiClient.get(`/courses/${courseId}/contents`).then((r) => r.data.data),
  progress: (courseId) => apiClient.get(`/courses/${courseId}/progress`).then((r) => r.data.data),
  markContentComplete: (courseId, contentId) =>
    apiClient.post(`/courses/${courseId}/contents/${contentId}/complete`).then((r) => r.data.data),
  uploadContent: (courseId, formData) =>
    apiClient
      .post(`/courses/${courseId}/contents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data),
};

export const assessmentApi = {
  list: (params) => apiClient.get('/assessments', { params }).then((r) => r.data.data),
  detail: (id) => apiClient.get(`/assessments/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/assessments', payload).then((r) => r.data.data),
  submit: (payload) => apiClient.post('/assessments/submit', payload).then((r) => r.data.data),
  evaluate: (submissionId, payload) =>
    apiClient.post(`/assessments/submissions/${submissionId}/evaluate`, payload).then((r) => r.data.data),
  mySubmissions: () => apiClient.get('/assessments/my-submissions').then((r) => r.data.data),
  pendingEvaluations: () => apiClient.get('/assessments/pending-evaluations').then((r) => r.data.data),
};

export const certificateApi = {
  myCertificates: () => apiClient.get('/certificates/my-certificates').then((r) => r.data.data),
  issue: (learnerId, courseId) =>
    apiClient.post('/certificates/issue', null, { params: { learnerId, courseId } }).then((r) => r.data.data),
  verify: (number) => apiClient.get(`/certificates/verify/${number}`).then((r) => r.data.data),
  downloadUrl: (number) => `${process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1'}/certificates/${number}/download`,
};

export const aiApi = {
  skillGap: () => apiClient.get('/ai/skill-gap').then((r) => r.data.data),
  chat: (message) => apiClient.post('/ai/chat', { message }).then((r) => r.data.data),
  studyPlan: (payload) => apiClient.post('/ai/study-plan', payload).then((r) => r.data.data),
  practiceQuiz: (payload) => apiClient.post('/ai/practice-quiz', payload).then((r) => r.data.data),
};

export const analyticsApi = {
  dashboard: () => apiClient.get('/analytics/dashboard').then((r) => r.data.data),
  exportCsvUrl: () => `${process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1'}/analytics/export/course-completion`,
};

export const placementApi = {
  companies: () => apiClient.get('/placements/companies').then((r) => r.data.data),
  createCompany: (payload) => apiClient.post('/placements/companies', payload).then((r) => r.data.data),
  jobs: () => apiClient.get('/placements/jobs').then((r) => r.data.data),
  createJob: (payload) => apiClient.post('/placements/jobs', payload).then((r) => r.data.data),
  placements: () => apiClient.get('/placements').then((r) => r.data.data),
  apply: (jobOpeningId) => apiClient.post(`/placements/apply/${jobOpeningId}`).then((r) => r.data.data),
  updateStatus: (id, status, offeredCtc) =>
    apiClient.patch(`/placements/${id}/status`, null, { params: { status, offeredCtc } }).then((r) => r.data.data),
  interviews: (placementId) => apiClient.get(`/placements/${placementId}/interviews`).then((r) => r.data.data),
  addInterview: (placementId, payload) =>
    apiClient.post(`/placements/${placementId}/interviews`, payload).then((r) => r.data.data),
};

export const governanceApi = {
  organizations: () => apiClient.get('/organizations').then((r) => r.data.data),
  currentOrganization: () => apiClient.get('/organizations/current').then((r) => r.data.data),
  updateVertical: (vertical, learnerLabel) =>
    apiClient.patch('/organizations/current/vertical', null, { params: { vertical, learnerLabel } }).then((r) => r.data.data),
  createOrganization: (payload) => apiClient.post('/organizations', payload).then((r) => r.data.data),
  auditLogs: () => apiClient.get('/audit-logs').then((r) => r.data.data),
};

export const sessionApi = {
  list: () => apiClient.get('/sessions').then((r) => r.data.data),
  schedule: (payload) => apiClient.post('/sessions', payload).then((r) => r.data.data),
  markAttendance: (sessionId) => apiClient.post(`/sessions/${sessionId}/attendance`).then((r) => r.data.data),
};

export const notificationApi = {
  list: (params) => apiClient.get('/notifications', { params }).then((r) => r.data.data),
  unreadCount: () => apiClient.get('/notifications/unread-count').then((r) => r.data.data),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then((r) => r.data),
};
