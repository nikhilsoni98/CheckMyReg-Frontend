import { apiRequest } from './api';

export async function loginAdmin(username, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

export async function logoutAdmin() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export async function getCurrentAdmin() {
  return apiRequest('/auth/me');
}

export async function changeAdminPassword(currentPassword, newPassword) {
  return apiRequest('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}
