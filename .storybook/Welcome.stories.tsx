import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight } from "lucide-react";

import { Button } from "../src/components/Button";
import { Input } from "../src/components/Input";

import "./welcome.css";

const meta = {
  parameters: {
    layout: "fullscreen",
  },
  tags: ["!autodocs"],
  title: "Welcome",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const storyHref = (storyId: string) => `/?path=/story/${storyId}`;

export const Introduction: Story = {
  render: () => (
    <main className="welcome-page" id="top">
      <div className="welcome-shell">
        <header className="welcome-header">
          <a className="welcome-wordmark" href="#top">
            <span aria-hidden="true" className="welcome-mark">
              A
            </span>
            <span>Azakhardev&apos;s design system</span>
          </a>
          <a className="welcome-nav-link" href="#components">
            Components
          </a>
        </header>

        <section aria-labelledby="welcome-title" className="welcome-hero">
          <div className="welcome-intro">
            <p className="welcome-eyebrow">A personal project</p>
            <h1 id="welcome-title">
              A design system I built, one component at a time.
            </h1>
            <p className="welcome-description">
              I started this to learn what a component library needs beyond
              appearance: clear APIs, accessible behavior, and styles that stay
              consistent. Here&apos;s what I&apos;ve made so far.
            </p>
            <a className="welcome-link" href="#components">
              Have a look around <ArrowRight aria-hidden="true" size={16} />
            </a>
          </div>

          <section
            aria-label="Component and theme preview"
            className="welcome-preview"
          >
            <div className="welcome-preview-heading">
              <span>A small sample</span>
              <span>Button · Input</span>
            </div>
            <label className="welcome-label" htmlFor="welcome-email">
              Email address
            </label>
            <Input
              className="welcome-input"
              id="welcome-email"
              placeholder="name@example.com"
              type="email"
            />
            <Button className="welcome-button" variant="primary">
              Continue
            </Button>
            <div className="welcome-colors">
              <span>Theme colors</span>
              <div
                aria-label="Primary, secondary, accent and success colors"
                className="welcome-swatches"
              >
                <i className="welcome-swatch welcome-swatch-primary" />
                <i className="welcome-swatch welcome-swatch-secondary" />
                <i className="welcome-swatch welcome-swatch-accent" />
                <i className="welcome-swatch welcome-swatch-success" />
              </div>
            </div>
          </section>
        </section>

        <section
          aria-labelledby="welcome-notes-title"
          className="welcome-notes"
        >
          <div className="welcome-section-heading">
            <h2 id="welcome-notes-title">Things I wanted to get right</h2>
            <p>A few of the details I kept coming back to.</p>
          </div>
          <div className="welcome-notes-grid">
            <article>
              <h3>Component APIs</h3>
              <p>Reusable pieces that stay straightforward to compose.</p>
            </article>
            <article>
              <h3>Interaction details</h3>
              <p>Keyboard access, focus states, validation, and feedback.</p>
            </article>
            <article>
              <h3>Shared theme</h3>
              <p>Color tokens that carry through components and themes.</p>
            </article>
          </div>
        </section>

        <section
          aria-labelledby="welcome-components-title"
          className="welcome-components"
          id="components"
        >
          <div className="welcome-section-heading">
            <h2 id="welcome-components-title">Have a look around</h2>
            <p>
              Each story shows a component in use, with its variations and
              controls.
            </p>
          </div>
          <div className="welcome-component-grid">
            <a
              className="welcome-component-card"
              href={storyHref("primitives-button--default")}
              target="_top"
            >
              <span>Primitives</span>
              <strong>Button</strong>
              <small>Variants, shapes, loading and interaction states.</small>
              <span className="welcome-card-link">
                Open Button stories <ArrowRight aria-hidden="true" size={15} />
              </span>
            </a>
            <a
              className="welcome-component-card"
              href={storyHref("form-input--default")}
              target="_top"
            >
              <span>Forms</span>
              <strong>Input</strong>
              <small>
                Icons, suffixes, validation and password visibility.
              </small>
              <span className="welcome-card-link">
                Open Input stories <ArrowRight aria-hidden="true" size={15} />
              </span>
            </a>
            <a
              className="welcome-component-card"
              href={storyHref("data-display-table--default")}
              target="_top"
            >
              <span>Data display</span>
              <strong>Table</strong>
              <small>
                Composed table elements, copyable cells and editing.
              </small>
              <span className="welcome-card-link">
                Open Table stories <ArrowRight aria-hidden="true" size={15} />
              </span>
            </a>
          </div>
        </section>

        <footer className="welcome-footer">
          <span>A work in progress by Artem Zakharchenko.</span>
          <span>React · TypeScript · Storybook</span>
        </footer>
      </div>
    </main>
  ),
};
