# Social Support Application

A government social support portal that allows citizens to apply for financial assistance with AI-powered writing assistance. Built with Next.js 15, React 19, and TypeScript.

## How to Run the Project

### Prerequisites

- **Node.js 18+** (recommended: 20.x or later)
- **npm** (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd social-support-app

# Install dependencies
npm install
```

### Setting Up the OpenAI API Key

1. Copy the example environment file:

   ```bash
   cp .env.local.example .env.local
   ```

2. Open `.env.local` and replace `your-api-key-here` with your OpenAI API key:

   ```env
   AI_API_KEY=sk-proj-your-actual-key-here
   ```

3. Get an API key from [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys) if you don't have one.

> The application works fully without an API key. The AI "Help Me Write" feature will show an error message, but all form fields can be filled in manually.

### Switching AI Providers

The app uses a model-agnostic adapter pattern. To switch providers, update `.env.local` only (no code changes needed):

```env
# Example: Switch to Anthropic Claude
AI_PROVIDER=anthropic
AI_MODEL=claude-3-haiku-20240307
AI_ENDPOINT=https://api.anthropic.com/v1/messages
AI_API_KEY=sk-ant-your-key-here
```

### Running the App

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

### Running Tests

```bash
# Run all tests (236 tests, 29 suites)
npm test

# Watch mode
npm test -- --watch

# With coverage report
npm run test:coverage
```

### Linting

```bash
npm run lint
```

---

## Architecture and Design Decisions

### Tech Stack

| Category  | Technology                                  |
| --------- | ------------------------------------------- |
| Framework | Next.js 15 (App Router) + React 19          |
| Language  | TypeScript (strict mode)                    |
| Styling   | Tailwind CSS v4 + CSS custom properties     |
| Forms     | React Hook Form + Zod validation            |
| i18n      | react-i18next (English + Arabic)            |
| AI        | Model-agnostic adapter (OpenAI / Anthropic) |
| Storage   | IndexedDB (submitted applications)          |
| Testing   | Jest 30 + React Testing Library             |

### Project Structure

```
src/
├── app/                  # Next.js App Router pages + API routes
│   ├── api/ai/generate/  # Server-side AI proxy (keeps API keys safe)
│   ├── apply/            # Multi-step application form
│   ├── applications/     # Submitted applications list (reads from IndexedDB)
│   └── success/          # Submission confirmation page
├── components/
│   ├── ui/               # Reusable UI primitives (Button, Input, Modal, etc.)
│   ├── form-steps/       # Wizard step components + FormWizard orchestrator
│   ├── ai-assistant/     # HelpMeWriteButton, SuggestionModal, SuggestionEditor
│   ├── layout/           # Header, Footer, LanguageSwitcher, ThemeToggle
│   └── errors/           # ErrorBoundary + fallback components
├── context/              # FormWizardContext, ThemeContext (useReducer)
├── hooks/                # useAIAssistant, useFormPersistence, useFormNavigation
├── services/
│   ├── ai/               # AI adapter interface + OpenAI/Anthropic implementations
│   ├── storage.ts        # localStorage helpers (auto-save)
│   └── db.ts             # IndexedDB service (submitted applications)
├── config/               # AI and app configuration from env vars
├── types/                # TypeScript type definitions
├── validations/          # Zod schemas per form step
├── i18n/                 # i18next configuration
└── utils/                # cn() utility, constants
```

### Key Architecture Decisions

**1. Server-Side AI Proxy**

All AI requests go through `/api/ai/generate` (a Next.js API route). API keys are stored in server-side environment variables (no `NEXT_PUBLIC_` prefix) and never sent to the browser. The client calls our own API endpoint, which forwards the request to the configured AI provider.

**2. Model-Agnostic Adapter Pattern**

An `AIAdapter` interface defines a single `generateCompletion()` method. Three implementations exist: `OpenAIAdapter`, `AnthropicAdapter`, and `CustomAdapter`. A factory function (`getAIAdapter`) selects the correct adapter based on the `AI_PROVIDER` environment variable. Switching models requires zero code changes — only `.env.local` needs updating.

**3. Form State Management**

React Hook Form owns all field values using uncontrolled inputs for performance. A separate `FormWizardContext` using `useReducer` manages wizard metadata (current step, completed steps, submission state). Zod schemas validate each step independently on transition and on final submit.

**4. Auto-Save with Restore**

A `useFormPersistence` hook watches form values via React Hook Form's `watch()` and debounces saves to `localStorage` every 500ms. On page load, if saved data exists, a restore prompt lets the user continue where they left off or start fresh. Saved data is cleared on successful submission.

**5. AI "Help Me Write" with 3 Suggestions**

Each textarea in Step 3 has a "Help Me Write" button. Clicking it sends the field name plus context from Step 2 (employment status, income, currency, dependents, housing) to the AI provider. The AI generates **3 different suggestion options** in a single request. The response appears in a modal where the user can:
- **Select** one of the 3 numbered suggestion cards
- **Accept** — Paste the selected suggestion directly into the form field
- **Edit** — Modify the selected suggestion in an inline editor before accepting
- **Discard** — Close the modal without changes

**6. Currency-Formatted Income**

The monthly income field includes a currency selector (USD, EUR, GBP, SAR, AED, EGP, INR) and a formatted text input that displays commas (e.g., "12,345"). The display uses a controlled text input while a hidden registered input keeps React Hook Form in sync with the raw numeric value. The selected currency symbol appears as a prefix inside the input.

**7. IndexedDB Persistence**

Submitted applications are saved to the browser's IndexedDB via `src/services/db.ts`. The `/applications` page reads all saved submissions and displays them as expandable cards with full details. Data persists across browser sessions and page refreshes. Each application can be deleted individually.

**8. Bilingual RTL Support**

Tailwind CSS v4's native `rtl:` variant and CSS logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`) handle layout direction automatically. The `dir` attribute on `<html>` toggles via the i18n language change listener. Fonts load via `next/font/google`: Inter for English, Noto Sans Arabic for Arabic.

**9. Theme System**

Tailwind `darkMode: 'class'` with CSS custom properties for semantic color tokens. A `ThemeContext` detects system preference on first load, allows manual toggle, and persists the user's choice to `localStorage`.

**10. Error Boundaries**

Three levels of error isolation prevent cascading failures:
- `GlobalErrorFallback` — catches app-level crashes
- `FormErrorFallback` — wraps the form wizard
- `AIErrorFallback` — wraps AI components so an AI failure never breaks the form

**11. Co-Located Tests**

Every component has a `.test.tsx` file right next to it. Tests use React Testing Library for user-centric assertions and mock i18n, localStorage, fetch, and IndexedDB as needed. The test suite covers UI components, form steps, validation schemas, AI adapters, hooks, database service, and integration between components.

### Data Flow

```
User Input
  -> React Hook Form (uncontrolled field state)
  -> Zod Validation (per-step schema)
  -> FormWizardContext (step navigation via useReducer)
  -> useFormPersistence -> localStorage (debounced auto-save)

AI Assistance (Step 3):
  "Help Me Write" click
  -> useAIAssistant hook (manages loading/error/success state)
  -> fetch POST /api/ai/generate (client -> server)
  -> AI Adapter -> OpenAI / Anthropic API (server-side only)
  -> Parse 3 suggestions (split by "---" delimiter)
  -> SuggestionModal -> Select card -> Accept / Edit / Discard
  -> Accepted text -> React Hook Form setValue()

Final Submit:
  -> saveApplication() -> IndexedDB (persistent browser storage)
  -> Clear localStorage auto-save data
  -> Redirect to /success page

View Submissions:
  /applications -> getAllApplications() -> IndexedDB
  -> Expandable cards with full application details
  -> Delete individual applications
```

---

## Pages

| Route | Description |
| ----- | ----------- |
| `/` | Home page with hero section and "Apply Now" CTA |
| `/apply` | Multi-step application form wizard |
| `/success` | Submission confirmation with links to view applications |
| `/applications` | List of all submitted applications (from IndexedDB) |

## Form Steps

| Step | Fields |
| ---- | ------ |
| 1. Personal Information | Full Name, National ID, Date of Birth, Gender, Address, City, State, Country, Phone, Email |
| 2. Family and Financial  | Marital Status, Number of Dependents, Employment Status, Housing Status, Currency, Monthly Income (formatted with commas and currency symbol) |
| 3. Situation Descriptions | Current Financial Situation, Employment Circumstances, Reason for Applying (each with AI "Help Me Write" generating 3 suggestions) |

---

## Potential Improvements

- **Authentication** — Add user login so applications are tied to accounts
- **File uploads** — Allow supporting documents (ID scans, proof of income)
- **Admin dashboard** — Review and process submitted applications
- **Real backend** — Replace IndexedDB with a server-side database (PostgreSQL, etc.)
- **Rate limiting** — Add server-side rate limiting on the AI proxy endpoint
- **E2E tests** — Add Playwright browser tests for full user flows
- **Response caching** — Cache AI responses for identical context to reduce API costs
- **Progressive enhancement** — Server-side form fallback for users with JS disabled

## License

MIT
