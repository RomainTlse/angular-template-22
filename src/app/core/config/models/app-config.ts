export type AppEnvironment = 'dev' | 'preprod' | 'prod';

export interface AppConfig {
  environment: AppEnvironment;
  apiBaseUrl: string;
  nestApiBaseUrl?: string;
  primeUiLicense?: string;
}
