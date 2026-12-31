import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MessageService } from 'primeng/api';

export type NotificationSeverity = 'success' | 'info' | 'warning' | 'error';

const duplicateWindowMs = 2_500;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messageService = inject(MessageService);
  private readonly transloco = inject(TranslocoService);
  private readonly recentMessages = new Map<string, ReturnType<typeof setTimeout>>();

  success(detail: string): void {
    this.show({
      severity: 'success',
      summary: this.transloco.translate('notifications.summary.success'),
      detail,
      life: 4_000,
    });
  }

  info(detail: string): void {
    this.show({
      severity: 'info',
      summary: this.transloco.translate('notifications.summary.info'),
      detail,
      life: 5_000,
    });
  }

  warning(detail: string): void {
    this.show({
      severity: 'warning',
      summary: this.transloco.translate('notifications.summary.warning'),
      detail,
      life: 7_000,
    });
  }

  error(detail: string): void {
    this.show({
      severity: 'error',
      summary: this.transloco.translate('notifications.summary.error'),
      detail,
      life: 8_000,
    });
  }

  critical(detail: string): void {
    this.show({
      severity: 'error',
      summary: this.transloco.translate('notifications.summary.critical'),
      detail,
      life: 0,
      sticky: true,
    });
  }

  private show(notification: {
    severity: NotificationSeverity;
    summary: string;
    detail: string;
    life: number;
    sticky?: boolean;
  }): void {
    const { severity, summary, detail, life, sticky = false } = notification;
    const identity = `${severity}:${summary}:${detail}`;

    if (this.recentMessages.has(identity)) {
      return;
    }

    this.recentMessages.set(
      identity,
      setTimeout(() => this.recentMessages.delete(identity), duplicateWindowMs),
    );

    this.messageService.add({
      severity: severity === 'warning' ? 'warn' : severity,
      summary,
      detail,
      life,
      sticky,
      key: 'global',
    });
  }
}
