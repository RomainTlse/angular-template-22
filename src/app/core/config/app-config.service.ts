import { Injectable } from '@angular/core';
import type { AppConfig, AppEnvironment } from './app-config.model';

@Injectable({
  providedIn: 'root',
})
export class AppConfigService {
  private config: AppConfig | null = null;

  async load(): Promise<void> {
    const response = await fetch('/config/app-config.json', {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Unable to load application configuration: HTTP ${response.status}`);
    }

    const data: unknown = await response.json();

    if (!this.isAppConfig(data)) {
      throw new Error('Invalid application configuration');
    }

    this.config = data;
  }

  get settings(): Readonly<AppConfig> {
    if (!this.config) {
      throw new Error('Application configuration has not been loaded');
    }

    return this.config;
  }

  private isAppConfig(value: unknown): value is AppConfig {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const config = value as Record<string, unknown>;

    const environments: readonly AppEnvironment[] = ['dev', 'preprod', 'prod'];

    if (
      typeof config['environment'] !== 'string' ||
      !environments.some((environment) => environment === config['environment'])
    ) {
      return false;
    }

    if (typeof config['apiBaseUrl'] !== 'string' || !config['apiBaseUrl'].trim()) {
      return false;
    }

    try {
      const url = new URL(config['apiBaseUrl']);

      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      return false;
    }
  }
}
