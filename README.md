# @artemdev04/design-system

A modern, accessible, and strongly typed React Design System built with **Vite**, **TypeScript**, and **Storybook**.

![Version](https://img.shields.io/github/package-json/v/azakhardev/DesignSystem/main?label=version&color=blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Progress](https://progress-bar.xyz/87?title=Progress)

### 🚀 Features

- ⚛️ **React 19+** projects support.
- 📘 **TypeScript** first approach with full type definitions.
- ⚡ **Vite** powered build for blazing fast performance.
- 🎨 **Storybook** included for component isolation and documentation.
- 🧪 **Vitest** integrated through Storybook also with Playwright.
- 🌳 **Tree-shakable** exports (ESM & UMD support).

### 📦 Installation

```bash
# Using npm
npm install @artemdev04/design-system

# Using yarn
yarn add @artemdev04/design-system

# Using pnpm
pnpm add @artemdev04/design-system
```

### 🔨 Usage

Import components directly into your React application:

```tsx
//Your imports

//!IMPORTANT: Import my Stylesheet
import "@artemdev04/design-system/style.css";
//And now you are ready to use my comopnents
import { Button } from "@artemdev04/design-system";

function App() {
  return (
    <Button variant="primary" onClick={() => console.log("Clicked!")}>
      Click me
    </Button>
  );
}
```

#### 🖌️ Tailwind Styles Usage

To use tailwind variables edit your `tailwind.config` file:

```js
/** @type {import('tailwindcss').Config} **/

//Import my tailwind preset
import designSystemPreset from "@artemdev04/design-system/tailwind.preset";

export default {
  //Insert it into the presets array
  presets: [designSystemPreset],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      //Feel free to use your own styles
    },
  },
  plugins: [],
};
```

**Tailwind v4.0** imports:

```js
//Your App.css or index.css
@layer theme, base, design-system, components,  utilities; // Priority least > most, utilities should be last

@import "@artemdev04/design-system/style.css" layer(design-system);
@import "tailwindcss";

@config "@artemdev04/design-system/tailwind.preset";
@source "@artemdev04/design-system/dist"; //Autocompletes my styles for you


//The rest of your styles, plugins, themes etc.
@theme {
  --color-avocado: oklch(0.84 0.18 117.33);
  //...
}
```
```ts
//Your vite.config.ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()], //!!!ADD THE tailwindcss PLUGIN!!!
});

```
```tsx
//Your App.tsx
//Previous imports
import "./App.css";
//import "@artemdev04/design-system/style.css"; - DONT DO IT, Should be managet by layers

function App() {
  return <div className="flex flex-col bg-background">{/*Children*/}</div>;
}
```

### 🤖 MCP Server

This repository includes a local **Model Context Protocol** server powered by `@storybook/addon-mcp`. It allows AI assistants to inspect component APIs, TypeScript props, and usage examples directly from your running local instance.

1. Start the local development environment:

```bash
npm run dev
```

2. Connect your MCP client using Streamable HTTP transport at:

```text
http://127.0.0.1:6006/mcp
```

Example MCP client configuration:

```json
{
  "mcpServers": {
    "artem-design-system": {
      "type": "http",
      "url": "[http://127.0.0.1:6006/mcp](http://127.0.0.1:6006/mcp)"
    }
  }
}
```

You can also inspect and test the available tools (`list-all-documentation`, `get-documentation`) locally via MCP Inspector:

```bash
npx @modelcontextprotocol/inspector
```

Then just add new server with `streamable-http` Transport property and `http://127.0.0.1:6006/mcp` URL

### 🛠 Development

Clone the repository and install dependencies:

```bash
git clone https://github.com/azakhardev/design-system.git
cd design-system
npm install
```

### Commands

| **Command**         | **Description**                                    |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Starts Vite in development mode.                   |
| `npm run storybook` | Starts the Storybook documentation server locally. |
| `npm run build`     | Builds the library for production (`dist` folder). |
| `npm run lint`      | Runs ESLint to check code quality.                 |

### Concepts in Figma

Link to figma: [Artem's Design System](https://www.figma.com/design/NRVDKidwFggutZuAZS52ek/DesignSystem?node-id=0-1&p=f&t=Y3IpAdGEQm6fIDgw-0)
