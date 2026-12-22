# PANTHER — Parth Ahir's Design Portfolio

A responsive, Minecraft-inspired portfolio for Parth Ahir (PANTHER), a graphic designer based in Surat, Gujarat. The site presents his profile, professional experience, software skills, services and education, selected design projects, and extra skills—including the Jr.Panther AI project—along with a contact section.

## Website preview

![PANTHER portfolio website preview](docs/website-screenshot.png)

> **Preview note:** This image is an illustrative visual mockup of the website, not a direct browser capture. A browser screenshot could not be captured in this environment because the available Chromium binary is missing required system libraries.

## Built with

- React 19 and TypeScript
- Vite
- Tailwind CSS 4 and custom styling
- Motion and Three.js for interactive visual effects
- Google GenAI integration for the Jr.Panther AI experience

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Vite serves the site at `http://localhost:3000` by default.

## Useful commands

```bash
npm run lint   # TypeScript check
npm run build  # Create the production build in dist/
```

## Configuration

The Jr.Panther AI experience uses the Google GenAI API. Set `VITE_GEMINI_API_KEY` in a local `.env` file to enable AI features; the app also supports a runtime API-key override in its settings. Never commit secrets or API keys.
