/**
 * SnapBox Backend — Input Validators
 * Shared validation helpers for UUIDs, template names, and profile fields
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_TEMPLATES = ['classic_vertical', 'modern_grid', 'vintage_film'];

function isValidUUID(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

function validateFullName(value) {
  if (typeof value !== 'string') {
    return { valid: false, value: '' };
  }
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > 100) {
    return { valid: false, value: trimmed };
  }
  return { valid: true, value: trimmed };
}

module.exports = {
  UUID_REGEX,
  ALLOWED_TEMPLATES,
  isValidUUID,
  validateFullName,
};
