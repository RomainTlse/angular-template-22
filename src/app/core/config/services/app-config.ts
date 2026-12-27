import { Service } from '@angular/core';
import type { AppConfig as AppConfigModel, AppEnvironment } from '../models/app-config';

@Service()
export class AppConfig {
  private config: AppConfigModel | null = null;

  async load(initialConfig?: unknown): Promise<void> {
    let data = initialConfig;

    if (data === undefined) {
      const response = await fetch('/config/app-config.json', {
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`Unable to load application configuration: HTTP ${response.status}`);
      }

      data = await response.json();
    }

    if (!this.isAppConfig(data)) {
      throw new Error('Invalid application configuration');
    }

    this.config = data;
  }

  get settings(): Readonly<AppConfigModel> {
    if (!this.config) {
      throw new Error('Application configuration has not been loaded');
    }

    return this.config;
  }

  private isAppConfig(value: unknown): value is AppConfigModel {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const config = value as Record<string, unknown>;
    const environments: readonly AppEnvironment[] = ['dev', 'preprod', 'prod'];

    if (typeof config['environment'] !== 'string' || !environments.includes(config['environment'] as AppEnvironment)) {
      return false;
    }

    return (
      this.isHttpUrl(config['apiBaseUrl']) &&
      (config['nestApiBaseUrl'] === undefined || this.isHttpUrl(config['nestApiBaseUrl'])) &&
      this.isPrimeUiLicense(config['primeUiLicense'])
    );
  }

  private isPrimeUiLicense(value: unknown): boolean {
    return value === undefined || (typeof value === 'string' && value.trim().length > 0 && value.length <= 4_096);
  }

  private isHttpUrl(value: unknown): boolean {
    if (typeof value !== 'string' || !value.trim()) {
      return false;
    }

    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      return false;
    }
  }
}
