import { apiDownloadFile, apiRequest, getDownloadUrl } from './api';

export async function getDashboardStats() {
  return apiRequest('/admin/records/stats');
}

export async function listRecords({ search = '', status = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  params.set('page', String(page));
  params.set('limit', String(limit));
  return apiRequest(`/admin/records?${params.toString()}`);
}

export async function getRecordById(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}`);
}

export async function createRecord(payload) {
  return apiRequest('/admin/records', {
    method: 'POST',
    body: payload,
  });
}

export async function updateRecord(id, payload) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deleteRecord(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function generateTranslationPreview(personalDetails, existingRu = {}) {
  return apiRequest('/admin/records/translate-preview', {
    method: 'POST',
    body: { personalDetails, existingRu },
  });
}

export async function generateRecordTranslation(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}/translate`, {
    method: 'POST',
  });
}

export async function generateQrCode(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}/qr/generate`, {
    method: 'POST',
  });
}

export async function getQrCodeDetails(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}/qr`);
}

export function getQrDownloadUrl(id, format = 'png') {
  return getDownloadUrl(
    `/admin/records/${encodeURIComponent(id)}/qr/download?format=${encodeURIComponent(format)}`
  );
}

export async function downloadQrFile(id, format = 'png') {
  const ext = format === 'svg' ? 'svg' : 'png';
  return apiDownloadFile(
    `/admin/records/${encodeURIComponent(id)}/qr/download?format=${encodeURIComponent(ext)}`,
    `${id}-qr.${ext}`
  );
}

export async function publishRecord(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
  });
}

export async function unpublishRecord(id) {
  return apiRequest(`/admin/records/${encodeURIComponent(id)}/unpublish`, {
    method: 'POST',
  });
}

export async function fetchPublicRecord(uniqueId) {
  return apiRequest(`/public/records/${encodeURIComponent(uniqueId)}`);
}

export async function unlockPublicRecord(uniqueId, pin) {
  return apiRequest(`/public/records/${encodeURIComponent(uniqueId)}/unlock`, {
    method: 'POST',
    body: { pin },
  });
}
