/**
 * SnapBox Backend — Supabase Service Helper
 * Interacts with Supabase REST API via Kong Gateway using the secure SERVICE_ROLE_KEY
 */

const SUPABASE_URL = process.env.SUPABASE_URL || 'http://kong:8000';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Perform a query against Supabase PostgREST
 * @param {string} endpoint - Path, e.g. '/rest/v1/profiles'
 * @param {object} options - fetch options (method, headers, body)
 */
async function supabaseFetch(endpoint, options = {}) {
  const url = `${SUPABASE_URL}${endpoint}`;
  const headers = {
    'apikey': SERVICE_KEY,
    'Authorization': `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = typeof data === 'object' && data.message ? data.message : String(data);
    const err = new Error(errorMsg);
    err.status = response.status;
    err.details = data;
    throw err;
  }

  return data;
}

module.exports = {
  supabaseFetch,
};

