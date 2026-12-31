import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { MessageService } from 'primeng/api';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';

import { NotificationService } from '@core/notifications/services/notification';
import { translocoTestingModule } from '../testing/transloco-testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, translocoTestingModule()],
      providers: [MessageService, providePrimeNG({ theme: { preset: Aura } })],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders notifications with accessible alert semantics and a close control', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    TestBed.inject(NotificationService).error('Une erreur est survenue.');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const alert = root.querySelector('[role="alert"]');

    expect(alert?.getAttribute('aria-live')).toBe('assertive');
    expect(alert?.getAttribute('aria-atomic')).toBe('true');
    expect(alert?.textContent).toContain('Une erreur est survenue.');
    expect(alert?.querySelector('button[aria-label]')).not.toBeNull();
  });

  it('shows the same notification again after it has been closed', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(App);
    const notifications = TestBed.inject(NotificationService);
    const root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    notifications.error('Connexion impossible.');
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('[role="alert"] button[aria-label]')?.click();
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(3_000);
    fixture.detectChanges();
    expect(root.querySelector('[role="alert"]')).toBeNull();

    notifications.error('Connexion impossible.');
    fixture.detectChanges();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain('Connexion impossible.');
    vi.useRealTimers();
  });
});
