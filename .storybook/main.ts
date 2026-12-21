import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    "../.storybook/Welcome.stories.tsx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: [
    "@storybook/addon-themes",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-mcp",
  ],
  framework: "@storybook/react-vite",
  docs: {
    defaultName: "Documentation",
  },
  features: {
    componentsManifest: true,
  },
};

export default config;
