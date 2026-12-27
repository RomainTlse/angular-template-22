import { isDevMode } from '@angular/core';

export const logApplicationError = (message: string, error: unknown, devMode: boolean = isDevMode()): void => {
  if (devMode) {
    console.error(message, error);
    return;
  }

  console.error(message);
};
