import { defineMain } from '@storybook/angular-vite/node';

export default defineMain({
  stories: ['../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  staticDirs: ['../public'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/angular-vite',
});
