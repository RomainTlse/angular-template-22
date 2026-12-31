import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { vi } from 'vitest';

import { translocoTestingModule } from '../../../../testing/transloco-testing';
import { NotificationService } from './notification';

describe('NotificationService', () => {
  const add = vi.fn();
  let service: NotificationService;

  beforeEach(() => {
    vi.useFakeTimers();
    add.mockClear();
    TestBed.configureTestingModule({
      imports: [translocoTestingModule()],
      providers: [NotificationService, { provide: MessageService, useValue: { add } }],
    });
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses the standard severity and duration for success notifications', () => {
    service.success('Enregistrement effectué.');

    expect(add).toHaveBeenCalledWith({
      severity: 'success',
      summary: 'Succès',
      detail: 'Enregistrement effectué.',
      life: 4_000,
      sticky: false,
      key: 'global',
    });
  });

  it.each([
    ['info', 'info', 'Information', 5_000],
    ['warning', 'warn', 'Attention', 7_000],
    ['error', 'error', 'Erreur', 8_000],
  ] as const)('uses the standard settings for %s notifications', (type, severity, summary, life) => {
    service[type]('Une information.');

    expect(add).toHaveBeenCalledWith({
      severity,
      summary,
      detail: 'Une information.',
      life,
      sticky: false,
      key: 'global',
    });
  });

  it('deduplicates an active notification and permits it again after the window', () => {
    service.error('Erreur réseau.');
    service.error('Erreur réseau.');

    expect(add).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2_500);
    service.error('Erreur réseau.');

    expect(add).toHaveBeenCalledTimes(2);
  });

  it('keeps critical notifications visible until dismissed', () => {
    service.critical('Une erreur inattendue est survenue.');

    expect(add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error', life: 0, sticky: true }));
  });
});
