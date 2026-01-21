import { User } from "./auth.model";
import { hashPassword, comparePassword } from "../../utils/password";
import redis from "../../config/redis";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/jwt";
import { v4 as uuid } from "uuid";

export async function signup(email: string, password: string) {
  const exists = await User.findOne({ email });
  if (exists) throw new Error("User already exists");

  const user = await User.create({
    email,
    passwordHash: await hashPassword(password),
  });

  return issueTokens(user);
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid credentials");

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new Error("Invalid credentials");

  return issueTokens(user);
}

async function issueTokens(user: any) {
  const tokenId = uuid();

  const accessToken = signAccessToken({
    userId: user._id,
    email: user.email,
  });

  const refreshToken = signRefreshToken({
    userId: user._id,
    tokenId,
  });

  await redis.set(
    `refresh:${user._id}:${tokenId}`,
    "1",
    "EX",
    60 * 60 * 24 * 7
  );

  return { accessToken, refreshToken };
}

export async function logout(userId: string) {
  const keys = await redis.keys(`refresh:${userId}:*`);
  if (keys.length) await redis.del(keys);
}


export async function refreshTokens(refreshToken: string) {
  let payload: any;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new Error("Invalid refresh token");
  }

  const { userId, tokenId } = payload;

  const key = `refresh:${userId}:${tokenId}`;
  const exists = await redis.get(key);

  if (!exists) {
    throw new Error("Refresh token revoked");
  }

  // Rotation: invalidate old token
  await redis.del(key);

  const newTokenId = uuid();

  const newAccessToken = signAccessToken({ userId });
  const newRefreshToken = signRefreshToken({
    userId,
    tokenId: newTokenId,
  });

  await redis.set(
    `refresh:${userId}:${newTokenId}`,
    "1",
    "EX",
    60 * 60 * 24 * 7
  );

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}
