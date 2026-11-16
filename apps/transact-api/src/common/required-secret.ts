import type { ConfigService } from '@nestjs/config';

/**
 * Read a signing secret that must be configured. Fails startup when it's
 * missing, short, or still a "change-in-prod" placeholder — previously these
 * fell back to a hard-coded default, so an environment that forgot the
 * variable silently signed sessions with a publicly known key.
 */
export function requiredSecret(config: ConfigService, key: string): string {
  const value = config.get<string>(key);
  if (!value || value.length < 32 || /change-in-prod/i.test(value)) {
    throw new Error(`${key} must be set to a random value of at least 32 characters`);
  }
  return value;
}
