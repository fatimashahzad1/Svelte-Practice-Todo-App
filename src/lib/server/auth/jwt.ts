import { SignJWT, jwtVerify } from 'jose';
import { db } from '../db';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// Use a default secret in development, but warn about it
const getJwtSecret = (): string => {
  if (JWT_SECRET) {
    return JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'development') {
    console.warn(
      '⚠️  WARNING: JWT_SECRET not set. Using a default secret for development only. ' +
        'Set JWT_SECRET in your .env file for production!'
    );
    return 'dev-secret-change-in-production-minimum-32-characters-long';
  }

  throw new Error(
    'JWT_SECRET environment variable is not set. Please add JWT_SECRET to your .env file. ' +
      "Generate a secure secret with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
  );
};

const secret = new TextEncoder().encode(getJwtSecret());

export interface TokenPayload {
  userId: string;
  type: 'access' | 'refresh';
}

/**
 * Generate a short-lived access token
 */
export async function generateAccessToken(userId: string): Promise<string> {
  const token = await new SignJWT({ userId, type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_ACCESS_EXPIRES_IN)
    .sign(secret);

  return token;
}

/**
 * Generate a long-lived refresh token and store it in the database
 */
export async function generateRefreshToken(userId: string): Promise<string> {
  const token = await new SignJWT({ userId, type: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_REFRESH_EXPIRES_IN)
    .sign(secret);

  // Calculate expiration date
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

  // Store refresh token in database
  await db.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt,
    },
  });

  return token;
}

/**
 * Verify and decode an access token
 */
export async function verifyAccessToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify<TokenPayload>(token, secret);
    if (payload.type !== 'access') {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verify a refresh token from the database
 */
export async function verifyRefreshToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    // First verify the JWT signature
    const { payload } = await jwtVerify<TokenPayload>(token, secret);
    if (payload.type !== 'refresh') {
      return null;
    }

    // Then check if it exists in the database and hasn't expired
    const storedToken = await db.refreshToken.findUnique({
      where: { token },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Delete a refresh token from the database (for logout)
 */
export async function deleteRefreshToken(token: string): Promise<void> {
  await db.refreshToken.deleteMany({
    where: { token },
  });
}

/**
 * Delete all refresh tokens for a user (for logout all devices)
 */
export async function deleteAllRefreshTokens(userId: string): Promise<void> {
  await db.refreshToken.deleteMany({
    where: { userId },
  });
}
