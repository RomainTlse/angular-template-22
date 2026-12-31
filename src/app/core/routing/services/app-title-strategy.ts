import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

const APPLICATION_NAME_KEY = 'application.name';

@Injectable()
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);
  private pageTitleKey = APPLICATION_NAME_KEY;

  constructor() {
    super();
    this.transloco.langChanges$.subscribe(() => this.setTitle());
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.pageTitleKey = this.buildTitle(snapshot) ?? APPLICATION_NAME_KEY;
    this.setTitle();
  }

  private setTitle(): void {
    const applicationName = this.transloco.translate(APPLICATION_NAME_KEY);
    const pageTitle = this.transloco.translate(this.pageTitleKey);
    this.title.setTitle(
      this.pageTitleKey === APPLICATION_NAME_KEY ? applicationName : `${pageTitle} | ${applicationName}`,
    );
  }
}
