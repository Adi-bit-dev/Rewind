# Rewind Frontend

This directory contains the web frontend for Rewind. It is a Next.js App Router application built with React, NextAuth, Tailwind CSS/PostCSS, Lucide icons, and the PayPal React SDK.

The frontend provides the public landing page, account flows, the main chat experience, timeline selection, profile management, premium upgrade UI, and scheduled backend maintenance requests.

## Directory Structure

```text
frontend/
├── src/app/               App Router pages, layouts, APIs, and global styles
├── componentFiles/        Reusable React UI components
├── componentStyles/       CSS paired with reusable components
├── pageStyles/            CSS for full pages
├── public/                Static files served directly by Next.js
├── utils/                 Authentication and provider helpers
├── package.json           Dependencies and npm scripts
├── package-lock.json      Locked npm dependency versions
├── next.config.mjs        Next.js image and framework configuration
├── jsconfig.json          JavaScript path configuration
├── postcss.config.mjs     Tailwind CSS/PostCSS configuration
├── eslint.config.mjs      ESLint and Next.js lint rules
├── vercel.json            Scheduled cron configuration
├── .env.local             Local environment variables
├── .gitignore             Files excluded from Git
└── readme.md              This frontend documentation
```

## `src/app/`

The `src/app/` directory uses the Next.js App Router. Each folder and file here contributes to routes or shared application structure.

### Shared application files

- `layout.js` - Defines the root HTML layout, loads Geist fonts, adds Microsoft Clarity, wraps the app in the NextAuth session provider, and imports global CSS.
- `page.js` - Serves `/` and renders the landing page.
- `globals.css` - Contains global Tailwind imports and base document styles.
- `favicon.ico` - Browser favicon.

### Pages

- `pages/authPage/page.jsx` - Sign-in and sign-up route at `/pages/authPage`. It displays the authentication card and feature summary.
- `pages/chat/page.jsx` - Main `/pages/chat` experience. It loads the current user, timelines, profile data, and chat history; sends messages to the backend; creates timelines; handles limits; and opens profile controls.
- `pages/upgrade/page.jsx` - Premium subscription page at `/pages/upgrade`. It presents plan features and renders the PayPal checkout.
- `pages/temp/page.jsx` - Temporary chat prototype at `/pages/temp`. Its current implementation is a static mockup and is not a replacement for the authenticated chat page.

### API routes

- `api/auth/[...nextauth]/route.js` - Creates the NextAuth handler with Google as the authentication provider.
- `api/cron/route.js` - Scheduled maintenance endpoint that retrieves basic-plan users from the backend and resets their monthly message count.

## `componentFiles/`

This directory contains reusable React components used by the landing page, authentication flow, chat interface, and subscription flow.

| File | Responsibility |
| --- | --- |
| `landingPage.jsx` | Composes the complete landing page from its section components |
| `navbar.jsx` | Responsive navigation for the landing and authentication areas |
| `hero.jsx` | Main landing-page introduction and primary call to action |
| `chatPreview.jsx` | Decorative preview of a past-self conversation |
| `whySection.jsx` | Landing-page content explaining Rewind's purpose |
| `howItWorks.jsx` | Landing-page explanation of the user journey |
| `features.jsx` | Feature summary for the landing or authentication experience |
| `ctaBanner.jsx` | Final landing-page conversion banner |
| `logo.jsx` | Rewind logo presentation |
| `authCard.jsx` | Sign-in, sign-up, Google authentication, and validation UI |
| `birthdayBox.jsx` | Birthday capture and account setup after manual or Google signup |
| `timeLine.jsx` | Modal for creating an age-based timeline |
| `profileBox.jsx` | Profile editing, birthday editing, and account export/paste controls |
| `messageBox.jsx` | Reusable confirmation or error modal |
| `typingIndicator.jsx` | Loading animation shown while the past self is responding |
| `paypal.jsx` | PayPal subscription button and subscription approval handling |

## `componentStyles/`

This directory contains CSS for reusable components. It is kept separate from page-level layouts.

| File | Component |
| --- | --- |
| `landingPage.css` | Shared landing-page wrapper |
| `navbar.css` | Navigation |
| `hero.css` | Hero section |
| `chatPreview.css` | Chat preview |
| `whySection.css` | Why/Rewind section |
| `howItWorks.css` | How-it-works section |
| `featuresStyles.css` | Features section |
| `ctaBanner.css` | Call-to-action banner |
| `authCardStyles.css` | Authentication card |
| `birthdayBoxStyles.css` | Birthday modal |
| `chatPages.css` | Authenticated chat layout and interface |
| `timelineStyles.css` | Timeline creation modal |
| `profileBoxStyles.css` | Profile modal |
| `messageBoxStyles.css` | Message/confirmation modal |
| `typingIndicatorStyles.css` | Typing indicator |

## `pageStyles/`

This directory contains CSS that styles a whole route rather than one reusable component.

- `authPage.css` - Authentication route layout and footer
- `upgradePageStyles.css` - Premium upgrade route
- `tempPage.css` - Temporary chat prototype route

## `public/`

The public directory exposes files directly at their relative URL.

- `bg_none_logo.png` - Logo asset used throughout the interface
- `logo.jpeg` - Additional logo image
- `common/aboutUs.html` - Static About Us page served at `/common/aboutUs.html`
- `common/privacy.html` - Static Privacy page served at `/common/privacy.html`
- `sitemap.xml` - Search-engine sitemap

## `utils/`

- `utility.js` - Google sign-in/sign-out helpers, local-storage user ID helpers, and email validation
- `providers.js` - Client component that provides the NextAuth `SessionProvider`

## Configuration Files

- `package.json` - Defines scripts and frontend dependencies
- `package-lock.json` - Records exact npm dependency resolutions
- `next.config.mjs` - Allows Next.js image loading from Cloudinary and Google profile-image hosts
- `jsconfig.json` - Defines the `@/*` alias as `./src/*`
- `postcss.config.mjs` - Enables the Tailwind CSS PostCSS plugin
- `eslint.config.mjs` - Enables Next.js Core Web Vitals ESLint rules
- `vercel.json` - Configures the Vercel cron route for monthly basic-plan resets
- `.gitignore` - Excludes dependencies, build output, environment files, logs, and local tooling artifacts
- `.env.local` - Local-only environment variables; do not commit credentials

## How the Main Pages Fit Together

```text
/                      Landing page
├── Navbar
├── Hero
├── Chat preview
├── Why section
├── How-it-works section
└── CTA banner

/pages/authPage        Account entry
├── Sign in
├── Sign up
├── Google OAuth
└── Birthday setup

/pages/chat            Authenticated experience
├── Timeline sidebar
├── Past-self chat
├── Profile modal
├── Timeline modal
└── Usage-limit handling

/pages/upgrade         Subscription experience
├── Plan features
└── PayPal subscription checkout
```

## Environment Variables

The frontend reads these variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | Base URL of the FastAPI backend |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `NEXT_PUBLIC_GOOGLE_CLIENT_SECERET` | Google OAuth client secret used by the current NextAuth route |
| `NEXT_PUBLIC_NEXTAUTH_SECRET` | Secret used by NextAuth |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | PayPal JavaScript SDK client ID |

Example local values:

```text
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
NEXT_PUBLIC_GOOGLE_CLIENT_SECERET=your_google_client_secret
NEXT_PUBLIC_NEXTAUTH_SECRET=your_nextauth_secret
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id
```

The misspelled `SECERET` name is part of the current implementation and must be kept consistent until the source is updated.

## Running the Frontend

From this directory:

```powershell
npm install
npm run dev
```

The application is available at `http://localhost:3000` by default. The FastAPI backend should be running separately and its URL should be assigned to `NEXT_PUBLIC_BACKEND_URL`.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the built application |
| `npm run lint` | Run ESLint |

## Backend Integration

The frontend communicates directly with the FastAPI service using `NEXT_PUBLIC_BACKEND_URL`. The main integrations include:

- `/sign-up` and `/sign-in` for account creation and login
- `/google-login` for Google account creation or retrieval
- `/chat` for initial and older chat retrieval and sending messages
- `/retreive-user-data` for profile, timeline, plan, and usage data
- `/new-timeline` for timeline creation
- `/update-user-info` for profile edits and premium upgrades
- `/retreive-general-data` for cron-based basic-plan maintenance

User IDs are stored in browser local storage under `RewinduserID`. Authentication state is managed by NextAuth, while the Rewind-specific user record is resolved through the backend.