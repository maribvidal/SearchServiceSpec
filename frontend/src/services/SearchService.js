import axios from 'axios';

const SEARCH_SERVICE_URL = import.meta.env.VITE_SEARCH_SERVICE_URL

export const searchDocuments = async (query, apiKey) => {
  const response = await axios.get(`${SEARCH_SERVICE_URL}/search`, {
    params: { q: query },
    headers: {
      Authorization: apiKey,
    },
  });
  return response.data;
};