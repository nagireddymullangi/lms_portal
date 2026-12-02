import apiClient from '../services/apiClient';

/**
 * Download an authenticated binary/file endpoint via axios with JWT Authorization header.
 */
export async function downloadAuthenticatedFile(url, filename) {
  const response = await apiClient.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
