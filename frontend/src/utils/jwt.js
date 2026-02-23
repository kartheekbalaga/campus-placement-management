/**
 * Decode JWT token without verification (client-side only)
 * Note: This does NOT verify the signature. Backend should always verify tokens.
 * This is only for extracting user info from the token payload.
 */
export function decodeToken(token) {
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
}

/**
 * Get role from JWT token
 */
export function getRoleFromToken(token) {
  const decoded = decodeToken(token);
  return decoded?.role || null;
}

/**
 * Get user ID from JWT token
 */
export function getUserIdFromToken(token) {
  const decoded = decodeToken(token);
  return decoded?.id || null;
}

/**
 * Check if token is expired (client-side check)
 */
export function isTokenExpired(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  return Date.now() >= decoded.exp * 1000;
}
