import axios from 'axios';

const SEARCH_SERVICE_URL = 'http://localhost:3002';

export const searchDocuments = async (query, apiKey) => {
  const response = await axios.get(`${SEARCH_SERVICE_URL}/search`, {
    params: { q: query },
    headers: {
      Authorization: apiKey,
    },
  });
  return response.data;
};