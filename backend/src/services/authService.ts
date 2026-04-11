import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as userRepository from '../repositories/userRepository';
import { ValidationError, UnauthorizedError } from '../types/errors';

const BCRYPT_ROUNDS = 12;

interface AuthResponse {
  token: string;
  user: { id: string; name: string; email: string; created_at: Date };
}

export const register = async (
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> => {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new ValidationError({ email: 'already in use' });
  }

  const hashed = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await userRepository.create({ name, email, password: hashed });

  const token = signToken(user.id, user.email);
  return { token, user: { id: user.id, name: user.name, email: user.email, created_at: user.created_at } };
};

export const login = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const user = await userRepository.findByEmail(email);
  if (!user) throw new UnauthorizedError();

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new UnauthorizedError();

  const token = signToken(user.id, user.email);
  return { token, user: { id: user.id, name: user.name, email: user.email, created_at: user.created_at } };
};

const signToken = (user_id: string, email: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  return jwt.sign({ user_id, email }, secret, { expiresIn: '24h' });
};
