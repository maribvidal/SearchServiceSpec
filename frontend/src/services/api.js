import axios from "axios";

// eslint-disable-next-line no-unused-vars
const BACKEND_URL = 'http://localhost:3000';

export const testAPI = axios.create({
    baseURL: BACKEND_URL,
    timeout: 5000,
    headers: { 
    'Content-Type': 'application/json' 
    },
});

let getTokenFn = null;

export const setupAuthInterceptor = (getAccessTokenSilently) => {
    getTokenFn = getAccessTokenSilently;
}

testAPI.interceptors.request.use(async (config) => {
  if (getTokenFn) {
    try {
      const token = await getTokenFn();
      config.headers.Authorization = `Bearer ${token}`;
    } catch (error) {
      console.error("No se pudo obtener el Access Token: ", error);
    }
  }
  return config;
});