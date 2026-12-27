import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AppConfig } from './app-config';

const validConfig = {
  environment: 'dev',
  apiBaseUrl: 'http://localhost:3000/api',
};

const mockFetch = (data: unknown): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(data),
    }),
  );
};

const setupService = (): AppConfig => {
  TestBed.configureTestingModule({});
  return TestBed.inject(AppConfig);
};

describe('AppConfig - initialization', () => {
  let service: AppConfig;

  beforeEach(() => {
    service = setupService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should throw when configuration is not loaded', () => {
    expect(() => service.settings).toThrow('Application configuration has not been loaded');
  });

  it('should load a valid configuration', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(validConfig),
    });

    vi.stubGlobal('fetch', fetchMock);

    await service.load();

    expect(fetchMock).toHaveBeenCalledWith('/config/app-config.json', {
      cache: 'no-store',
    });

    expect(service.settings).toEqual(validConfig);
  });

  it('should use the configuration prefetched before bootstrap', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const config = { ...validConfig, primeUiLicense: 'license-key' };

    await service.load(config);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(service.settings).toEqual(config);
  });
});

describe('AppConfig - validation', () => {
  let service: AppConfig;

  beforeEach(() => {
    service = setupService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should reject an unknown environment', async () => {
    mockFetch({
      ...validConfig,
      environment: 'staging',
    });

    await expect(service.load()).rejects.toThrow('Invalid application configuration');
  });

  it('should reject a null configuration', async () => {
    mockFetch(null);

    await expect(service.load()).rejects.toThrow('Invalid application configuration');
  });

  it('should reject an empty API URL', async () => {
    mockFetch({
      ...validConfig,
      apiBaseUrl: '',
    });

    await expect(service.load()).rejects.toThrow('Invalid application configuration');
  });

  it('should reject an invalid API URL', async () => {
    mockFetch({
      ...validConfig,
      apiBaseUrl: 'invalid-url',
    });

    await expect(service.load()).rejects.toThrow('Invalid application configuration');
  });

  it.each(['http://localhost:3001/api', 'https://nest.example.com/api'])(
    'should accept Nest URL %s',
    async (nestApiBaseUrl) => {
      mockFetch({ ...validConfig, nestApiBaseUrl });

      await service.load();

      expect(service.settings.nestApiBaseUrl).toBe(nestApiBaseUrl);
    },
  );

  it.each(['', '  ', 'invalid-url', '/api', 'ftp://example.com', null, 123])(
    'should reject invalid Nest URL %s',
    async (nestApiBaseUrl) => {
      mockFetch({ ...validConfig, nestApiBaseUrl });

      await expect(service.load()).rejects.toThrow('Invalid application configuration');
    },
  );
});

describe('AppConfig - optional PrimeUI license setting', () => {
  let service: AppConfig;

  beforeEach(() => {
    service = setupService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should reject an empty PrimeUI license value', async () => {
    mockFetch({ ...validConfig, primeUiLicense: ' ' });

    await expect(service.load()).rejects.toThrow('Invalid application configuration');
  });
});

describe('AppConfig - HTTP errors', () => {
  let service: AppConfig;

  beforeEach(() => {
    service = setupService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should reject an HTTP error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      }),
    );

    await expect(service.load()).rejects.toThrow('Unable to load application configuration: HTTP 404');
  });
});

describe('AppConfig - environments', () => {
  let service: AppConfig;

  beforeEach(() => {
    service = setupService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should accept preproduction configuration', async () => {
    const preprodConfig = {
      environment: 'preprod',
      apiBaseUrl: 'https://api-preprod.example.com/api',
    };

    mockFetch(preprodConfig);

    await service.load();

    expect(service.settings).toEqual(preprodConfig);
  });

  it('should accept production configuration', async () => {
    const prodConfig = {
      environment: 'prod',
      apiBaseUrl: 'https://api.example.com/api',
    };

    mockFetch(prodConfig);

    await service.load();

    expect(service.settings).toEqual(prodConfig);
  });
});
