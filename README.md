# Testimonial HTML Generator

A small Svelte + Vite app that converts pasted testimonial text into ready-to-paste HTML
snippets in the `testimonial_inner` format.

## Input format

Paste one or more testimonials, each as four lines, separated by a blank line:

```
Title
"Quote text"
Name
Product
```

## Local development

Requires Node.js 18+.

```
npm install
npm run dev
```

Build for production:

```
npm run build
```

## Deploying to GitHub Pages

This repo includes `.github/workflows/deploy.yml`, which builds the app and deploys it via
GitHub Actions on every push to `main`.

One-time setup on GitHub:

1. Push this repo to GitHub.
2. In the repo, go to **Settings > Pages**.
3. Under **Build and deployment > Source**, select **GitHub Actions**.
4. Push to `main` (or run the workflow manually) — the site will be published at
   `https://<user>.github.io/<repo>/`.
