import { inject, Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

export type NotificationSeverity = 'success' | 'info' | 'warning' | 'error';

const duplicateWindowMs = 2_500;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messageService = inject(MessageService);
  private readonly recentMessages = new Map<string, ReturnType<typeof setTimeout>>();

  success(detail: string): void {
    this.show({ severity: 'success', summary: 'Succès', detail, life: 4_000 });
  }

  info(detail: string): void {
    this.show({ severity: 'info', summary: 'Information', detail, life: 5_000 });
  }

  warning(detail: string): void {
    this.show({ severity: 'warning', summary: 'Attention', detail, life: 7_000 });
  }

  error(detail: string): void {
    this.show({ severity: 'error', summary: 'Erreur', detail, life: 8_000 });
  }

  critical(detail: string): void {
    this.show({ severity: 'error', summary: 'Erreur critique', detail, life: 0, sticky: true });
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
