import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { startMocks } from './mock-bootstrap';

startMocks()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err: unknown) => {
    console.error(err);
  });
