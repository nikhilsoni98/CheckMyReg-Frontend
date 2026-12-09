import { apiRequest } from './api';

export async function getPortalSettings() {
  return apiRequest('/admin/settings');
}

export async function updatePortalSettings(settings) {
  return apiRequest('/admin/settings', {
    method: 'PUT',
    body: settings,
  });
}
