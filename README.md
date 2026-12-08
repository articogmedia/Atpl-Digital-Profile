# ATPL Digital Company Profile — Next.js

This is the **new Next.js project** for the ATPL digital company profile.

## What is included

- `public/atpl-brochure.html` — the new 16-page HTML brochure supplied for this work. It is preserved as provided and contains the PageFlip-based 3D page-turn experience, section navigation and previous/next controls.
- `app/` — Next.js App Router wrapper, responsive shell and fullscreen control.
- `public/client-logos/` — extracted client logo library, kept in industry folders.
- `public/source-materials/` — original company profile PDF and site-reference spreadsheet.
- `reference/Atpl-Brochure-main-reference.zip` — the earlier Next.js project, included strictly as a reference.
- `reference/atpl-brochure-original.html` — unchanged copy of the new HTML source.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production build:

```bash
npm run build
npm start
```

## Important implementation note

The supplied 16-page HTML brochure is loaded inside the Next.js application using an iframe so its existing page layout, embedded imagery, navigation and page-flip script remain intact. The page-flip library is currently loaded by the HTML from jsDelivr, so an internet connection is required for the 3D animation. The surrounding application is a Next.js App Router project.

## Before client delivery

Please confirm all factual and commercial details with ATPL before publishing, especially:
- service guarantee and parts warranty wording;
- project/client counts and site references;
- phone, email, registered-office and branch details;
- technical specifications and capacity claims;
- permissions to display client names and logos.

The PDF, spreadsheet and logo library are source/reference material. They are not all automatically displayed in the brochure; use the appropriate approved assets and verified project information when making content revisions.


## Design system update

See `docs/ATPL-DESIGN-SYSTEM.md` for the colour, typography, layout, component and asset rules.

The application shell now uses the navy/blue presentation palette shown in the approved screenshot. The header displays the original ATPL logo only; the company-name and subtitle text have been removed. The logo is extracted from the supplied brochure artwork and stored at `public/atpl-logo.png`.

The brochure pages retain their white editorial print treatment, with ATPL blue/navy and green accents. The dark navy/blue background is for the digital presentation stage, not a replacement for the brochure's page backgrounds.


## Final approved visual direction

The final application frame uses the preferred dark navy-blue presentation theme (`#061522`, `#071A2B`, `#153958`, `#0D2943`) around the existing white editorial brochure pages. The header shows only the original ATPL logo, with the official website and fullscreen control retained. See `docs/ATPL-DESIGN-SYSTEM.md`.
