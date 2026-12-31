import type { StorybookConfig } from '@storybook/react-vite';

// Where the stories are and which add-ons Storybook uses.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
};

export default config;
