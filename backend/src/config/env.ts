const required = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

// Lazy getters so the module can be imported without all env vars present
// (e.g., in test setup before process.env is populated)
export const env = {
  get NODE_ENV() { return process.env.NODE_ENV ?? 'development'; },
  get PORT() { return parseInt(process.env.PORT ?? '3000', 10); },
  get DATABASE_URL() { return required('DATABASE_URL'); },
  get JWT_SECRET() { return required('JWT_SECRET'); },
  get isProduction() { return process.env.NODE_ENV === 'production'; },
  get isTest() { return process.env.NODE_ENV === 'test'; },
};
