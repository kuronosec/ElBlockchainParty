function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const zikuaniConfig = {
  clientId: requireEnv("CLIENT_ID"),
  clientSecret: requireEnv("CLIENT_SECRET"),
  sessionSecret: requireEnv("SESSION_SECRET"),
  redirectUri:
    process.env.REDIRECT_URI ??
    "http://localhost:3000/api/auth/callback",
  authServerUrl: process.env.AUTH_SERVER_URL ?? "https://app.sakundi.io",
  defaultCountry: process.env.DEFAULT_COUNTRY ?? "CRI",
};
