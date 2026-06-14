import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = Cookies.get('malahi_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const lang = typeof window !== 'undefined' ? localStorage.getItem('malahi_lang') || 'en' : 'en';
  config.headers['Accept-Language'] = lang;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      Cookies.remove('malahi_token');
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/careers/admin/login';
      }
    }
    return Promise.reject(err);
  }
);

export const submitApplication = (formData: FormData) =>
  api.post('/applications', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const checkEmail = (email: string) => api.get(`/applications/check-email?email=${encodeURIComponent(email)}`);
export const checkMobile = (mobile: string) => api.get(`/applications/check-mobile?mobile=${encodeURIComponent(mobile)}`);
export const getSettingsPublic = () => Promise.all([
  api.get('/settings/branches?activeOnly=true'),
  api.get('/settings/specialities?activeOnly=true'),
  api.get('/settings/professions?activeOnly=true'),
  api.get('/settings/nationalities?activeOnly=true'),
]);

export const login = (data: { email: string; password: string }) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (email: string) => api.post('/auth/forgot-password', { email });

export const getApplications = (params: Record<string, unknown>) => api.get('/applications', { params });
export const getApplication = (id: number) => api.get(`/applications/${id}`);
export const updateApplication = (id: number, data: Record<string, unknown>) => api.patch(`/applications/${id}`, data);
export const getApplicationNotes = (id: number) => api.get(`/applications/${id}/notes`);
export const addApplicationNote = (id: number, content: string) => api.post(`/applications/${id}/notes`, { content });
export const exportApplications = (params: Record<string, unknown>) =>
  api.get('/applications/export', { params, responseType: 'blob' });
export const downloadCv = (id: number) =>
  api.get(`/applications/${id}/cv`, { responseType: 'blob' });

export const getStatuses = () => api.get('/settings/statuses');
export const getBranches = () => api.get('/settings/branches');
export const getSpecialities = () => api.get('/settings/specialities');
export const getProfessions = () => api.get('/settings/professions');
export const getNationalities = () => api.get('/settings/nationalities');
export const getEmailTemplates = () => api.get('/settings/email-templates');
export const updateEmailTemplate = (id: number, data: Record<string, unknown>) => api.patch(`/settings/email-templates/${id}`, data);
export const createBranch = (data: Record<string, unknown>) => api.post('/settings/branches', data);
export const updateBranch = (id: number, data: Record<string, unknown>) => api.patch(`/settings/branches/${id}`, data);
export const toggleBranch = (id: number) => api.patch(`/settings/branches/${id}/toggle`);
export const createSpeciality = (data: Record<string, unknown>) => api.post('/settings/specialities', data);
export const updateSpeciality = (id: number, data: Record<string, unknown>) => api.patch(`/settings/specialities/${id}`, data);
export const toggleSpeciality = (id: number) => api.patch(`/settings/specialities/${id}/toggle`);
export const createProfession = (data: Record<string, unknown>) => api.post('/settings/professions', data);
export const updateProfession = (id: number, data: Record<string, unknown>) => api.patch(`/settings/professions/${id}`, data);
export const toggleProfession = (id: number) => api.patch(`/settings/professions/${id}/toggle`);
export const createNationality = (data: Record<string, unknown>) => api.post('/settings/nationalities', data);
export const updateNationality = (id: number, data: Record<string, unknown>) => api.patch(`/settings/nationalities/${id}`, data);
export const toggleNationality = (id: number) => api.patch(`/settings/nationalities/${id}/toggle`);
export const createStatus = (data: Record<string, unknown>) => api.post('/settings/statuses', data);
export const updateStatus = (id: number, data: Record<string, unknown>) => api.patch(`/settings/statuses/${id}`, data);
export const toggleStatus = (id: number) => api.patch(`/settings/statuses/${id}/toggle`);

export const getSystemSettings = () => api.get('/settings/system');
export const updateSystemSetting = (key: string, value: string) => api.patch(`/settings/system/${key}`, { value });

export const getUsers = () => api.get('/users');
export const createUser = (data: Record<string, unknown>) => api.post('/users', data);
export const updateUser = (id: string, data: Record<string, unknown>) => api.patch(`/users/${id}`, data);
export const deactivateUser = (id: string) => api.patch(`/users/${id}/deactivate`);
export const activateUser = (id: string) => api.patch(`/users/${id}/activate`);

export const getAuditLogs = (params: Record<string, unknown>) => api.get('/audit-logs', { params });
