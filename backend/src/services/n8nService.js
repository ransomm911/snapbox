/**
 * SnapBox — n8n Webhook Service
 * Sends non-blocking event notifications to n8n after successful photo session saves.
 * Failure of this service must NEVER break the photo save flow.
 */

const DEFAULT_N8N_WEBHOOK_URL = 'http://n8n:5678/webhook/snapbox-photo-saved';
const N8N_TIMEOUT_MS = 5000;

/**
 * Returns the configured n8n webhook URL dynamically.
 */
function getWebhookUrl() {
  return process.env.N8N_WEBHOOK_URL || DEFAULT_N8N_WEBHOOK_URL;
}

/**
 * Returns the configured n8n webhook shared secret dynamically.
 */
function getWebhookSecret() {
  return (process.env.N8N_WEBHOOK_SECRET || '').trim();
}

/**
 * Sends a photo_saved event to the n8n webhook (non-blocking, fire-and-forget).
 * Payload contains only non-sensitive metadata — no photos, no JWT, no passwords.
 *
 * @param {Object} payload
 * @param {string} payload.session_id    - UUID of the saved session
 * @param {string} payload.session_code  - Human-readable session code
 * @param {string} payload.user_id       - UUID of the session owner
 * @param {number} payload.photo_count   - Number of original photos captured
 * @param {boolean} payload.strip_saved  - Whether the photo strip was persisted
 * @param {string} payload.created_at    - ISO 8601 timestamp from the database
 */
async function sendPhotoSavedEvent(payload) {
  let timer;
  try {
    if (!payload || typeof payload !== 'object') {
      console.warn('[n8n] Invalid payload provided to sendPhotoSavedEvent');
      return;
    }

    const controller = new AbortController();
    timer = setTimeout(() => controller.abort(), N8N_TIMEOUT_MS);

    const eventBody = {
      event: 'photo_saved',
      source: 'snapbox',
      session_id: payload.session_id,
      session_code: payload.session_code,
      user_id: payload.user_id,
      photo_count: payload.photo_count,
      strip_saved: payload.strip_saved,
      created_at: payload.created_at,
    };

    const webhookUrl = getWebhookUrl();
    const webhookSecret = getWebhookSecret();
    const headers = { 'Content-Type': 'application/json' };

    if (webhookSecret) {
      headers['X-SnapBox-Webhook-Secret'] = webhookSecret;
    } else {
      console.warn(
        '[n8n] N8N_WEBHOOK_SECRET is empty; sending webhook without secret header (non-blocking)'
      );
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(eventBody),
      signal: controller.signal,
    });

    console.log(
      `[n8n] Event photo_saved sent → HTTP ${response.status} (session: ${payload.session_code || 'unknown'})`
    );
  } catch (err) {
    if (err.name === 'AbortError') {
      console.warn(
        `[n8n] Event delivery timed out after ${N8N_TIMEOUT_MS}ms (non-blocking, session: ${payload?.session_code || 'unknown'})`
      );
    } else {
      console.warn(`[n8n] Event delivery failed (non-blocking): ${err.message}`);
    }
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = {
  sendPhotoSavedEvent,
  getWebhookUrl,
  getWebhookSecret,
  DEFAULT_N8N_WEBHOOK_URL,
};
