/** Reads a required server env var. Throws a clear error so misconfiguration shows up in the logs. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export const hasEnv = (...names: string[]) => names.every((n) => Boolean(process.env[n]));
