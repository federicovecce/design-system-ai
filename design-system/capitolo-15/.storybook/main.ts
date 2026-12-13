import type { StorybookConfig } from '@storybook/react-vite';

// Dove stanno le storie e quali estensioni Storybook usa.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
};

export default config;
