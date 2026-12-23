import { testAPI } from './api.js'

export const createSite = async (siteData) => {
    try {
        // Intentar hacer la petición al endpoint
        const response = await testAPI.post('/sites/', {
            name: siteData.name,
            url: siteData.url,
            depthLevel: parseInt(siteData.depthlevel, 10),
            captureFrequency: parseInt(siteData.captfreq, 10),
            documentExtractor: siteData.docextr,
            pageResolver: siteData.pageres,
        })
        return response.data;
    } catch (error) {
        console.error(error)
        throw error
    }
}

export const updateSite = async (siteId, siteData) => {
    try {
        const response = await testAPI.patch(`/sites/${siteId}`, siteData)
        return response.data;
    } catch (error) {
        console.error(error)
        throw error
    }
}

export const deleteSite = async (siteId) => {
    try {
        const response = await testAPI.delete(`/sites/${siteId}`)
        return response.data;
    } catch (error) {
        console.error(error)
        throw error
    }
}

export const getSiteById = async (siteId) => {
    try {
        const response = await testAPI.get(`/sites/${siteId}`)
        return response.data;
    } catch (error) {
        console.error(error)
        throw error
    }
}

export const testExtractor = async ({ url, documentExtractor, pageResolver }) => {
  const payload = { url, documentExtractor };
  if (pageResolver && pageResolver.trim() !== '') {
    payload.pageResolver = pageResolver;
  }
  const response = await testAPI.post('/sites/test-extractor', payload, {
    timeout: 25000,
  });
  return response.data;
};

export const generateScripts = async ({ url, prompt, target = 'both' }) => {
  const response = await testAPI.post(
    '/sites/generate-scripts',
    {
      url,
      prompt,
      target,
    },
    {
      timeout: 45000,
    },
  );
  return response.data;
};