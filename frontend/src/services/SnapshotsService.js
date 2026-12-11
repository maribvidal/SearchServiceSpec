import { testAPI } from './api.js';

export const getSnapshotsBySite = async (siteId) => {
  const response = await testAPI.get(`/snapshots/site/${siteId}`);
  return response.data;
};

export const getDocumentsBySnapshot = async (snapshotId) => {
  const response = await testAPI.get(`/snapshots/${snapshotId}/documents`);
  return response.data;
};