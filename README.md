# IELTS Expression Scaffold

A self-use IELTS Writing Task 2 body paragraph scaffold builder. The app helps a learner construct English expression through topic analysis, stance cards, argument cards, content expansion, sentence slots, real-time paragraph preview, polishing, and review.

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` if it does not exist:

```env
LLM_PROVIDER=deepseek
LLM_BASE_URL=
LLM_API_KEY=
LLM_MODEL=deepseek-flash-v4
LLM_TIMEOUT_MS=60000
LLM_MAX_TOKENS=2048
```

Fill these two values:

```env
LLM_BASE_URL=your provider base url
LLM_API_KEY=your provider api key
```

If your DeepSeek Flash v4 model ID differs from `deepseek-flash-v4`, update `LLM_MODEL`.

## Run

```bash
npm run dev
```

Open the local Next.js URL shown in the terminal.

## Verify

```bash
npm run typecheck
npm run test
npm run build
```

## MVP flow

1. Paste an IELTS Writing Task 2 question.
2. Generate stance cards.
3. Choose a stance.
4. Generate argument cards.
5. Choose an argument.
6. Generate content expansion cards.
7. Choose a paragraph structure.
8. Fill sentence slots manually or from generated expressions.
9. Preview the paragraph in real time.
10. Polish and review the paragraph.

The current practice is saved in browser localStorage under:

```text
ielts-expression-scaffold:current-practice
```

API keys are never stored in localStorage and are only read on the server.
