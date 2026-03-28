import jwt from "jsonwebtoken";
import { env } from "../config/env";
import * as crypto from 'crypto';

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

interface ValidationOptions {
  audience?: string | string[];
  issuer?: string | string[];
}

export function validateJwt(
  token: string,
  secret: string | Buffer,
  options: ValidationOptions = {}
): boolean {
  if (!token || typeof token !== 'string') {
    return false;
  }

  const trimmedToken = token.trim();
  if (trimmedToken.length === 0) {
    return false;
  }

  const parts = trimmedToken.split('.');
  if (parts.length !== 3) {
    return false;
  }

  try {
    const decoded = jwt.decode(trimmedToken, { complete: true });
    if (!decoded || decoded.header.alg === 'none') {
      return false;
    }

    const verifyOptions: jwt.VerifyOptions = {
      algorithms: ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'ES256', 'ES384', 'ES512'],
    };

    if (options.audience) {
      (verifyOptions as any).audience = options.audience;
    }

    if (options.issuer) {
      (verifyOptions as any).issuer = options.issuer;
    }

    jwt.verify(trimmedToken, secret, verifyOptions);
    return true;
  } catch {
    return false;
  }
}