const crypto = require('crypto');

/**
 * Verifies the GitHub webhook signature.
 * @param {string} signature - The X-Hub-Signature-256 header from GitHub.
 * @param {string} payload - The raw request body.
 * @param {string} secret - The GitHub Webhook Secret.
 * @returns {boolean} - True if the signature is valid.
 */
function verifySignature(signature, payload, secret) {
  if (!signature || !payload || !secret) {
    return false;
  }

  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

module.exports = { verifySignature };
