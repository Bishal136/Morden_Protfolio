const jwt = require('jsonwebtoken');

/**
 * Generate short-lived Access Token (JWT)
 * @param {string} adminId
 * @param {string} email
 * @returns {string} Signed JWT
 */
const generateAccessToken = (adminId, email) => {
  return jwt.sign(
    { id: adminId, email },
    process.env.ACCESS_TOKEN_SECRET || 'dev_access_token_secret_bishal_portfolio_2026_secure',
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m',
    }
  );
};

/**
 * Generate long-lived Refresh Token (JWT)
 * @param {string} adminId
 * @returns {string} Signed JWT
 */
const generateRefreshToken = (adminId) => {
  return jwt.sign(
    { id: adminId },
    process.env.REFRESH_TOKEN_SECRET || 'dev_refresh_token_secret_bishal_portfolio_2026_secure',
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d',
    }
  );
};

/**
 * Send Refresh Token as HttpOnly, Secure cookie
 * @param {object} res - Express response object
 * @param {string} refreshToken - JWT Refresh Token
 */
/**
 * Build proxy-aware cookie options for refresh tokens.
 * Supports COOKIE_SECURE ('auto' | 'true' | 'false') and COOKIE_SAME_SITE ('lax' | 'strict' | 'none').
 * @param {object} res - Express response object
 * @param {object} [req] - Optional Express request object
 * @returns {object} Cookie options without maxAge
 */
const getRefreshCookieOptions = (res, req) => {
  const reqObj = req || res?.req;
  const forwardedProto = String(reqObj?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttpsRequest = Boolean(reqObj?.secure || forwardedProto === 'https');

  const secureMode = (process.env.COOKIE_SECURE || 'auto').trim().toLowerCase();
  let secure;
  if (secureMode === 'true') {
    secure = true;
  } else if (secureMode === 'false') {
    secure = false;
  } else if (reqObj) {
    secure = isHttpsRequest;
  } else {
    secure = process.env.NODE_ENV === 'production';
  }

  const requestedSameSite = (process.env.COOKIE_SAME_SITE || 'lax')
    .trim()
    .toLowerCase();
  const sameSite = ['lax', 'strict', 'none'].includes(requestedSameSite)
    ? requestedSameSite === 'none' && !secure
      ? 'lax'
      : requestedSameSite
    : 'lax';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/auth',
  };
};

/**
 * Send Refresh Token inside an HTTP-only cookie
 * @param {object} res - Express response object
 * @param {string} refreshToken - JWT refresh token
 * @param {object} [req] - Optional Express request object
 */
const sendRefreshTokenCookie = (res, refreshToken, req) => {
  res.cookie('refreshToken', refreshToken, {
    ...getRefreshCookieOptions(res, req),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });
};

/**
 * Clear Refresh Token Cookie
 * @param {object} res - Express response object
 * @param {object} [req] - Optional Express request object
 */
const clearRefreshTokenCookie = (res, req) => {
  res.clearCookie('refreshToken', getRefreshCookieOptions(res, req));
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  sendRefreshTokenCookie,
  clearRefreshTokenCookie,
};
