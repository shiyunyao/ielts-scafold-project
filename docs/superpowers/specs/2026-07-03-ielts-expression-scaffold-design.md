# IELTS Expression Scaffold Builder MVP Design

Date: 2026-07-03

## 1. Goal

Build a self-use web app for IELTS Writing Task 2 body paragraph practice. The app helps a learner construct English expression step by step instead of asking them to write a complete paragraph first.

The MVP focuses on one complete loop:

```text
Paste Task 2 question
→ generate stance cards
→ choose a stance
→ generate argument cards
→ choose an argument
→ generate content expansion cards
→ choose paragraph structure
→ fill sentence slots
→ preview the paragraph in real time
→ polish the paragraph
→ review and reflect
```

The product should feel like an expression scaffold, not a chat app and not a traditional correction tool.

## 2. Confirmed technology and model integration

The app will use:

- Next.js App Router
- React
- TypeScript
- Server-side API routes
- Browser `localStorage` for the current practice session
- DeepSeek Flash v4 through an OpenAI-compatible chat completions API

The implementation will not bind to the Anthropic SDK. The LLM provider will be a generic OpenAI-compatible server-side provider because the selected runtime model is DeepSeek Flash v4.

The assistant will create `.env.local` with placeholders:

```env
LLM_PROVIDER=deepseek
LLM_BASE_URL=
LLM_API_KEY=
LLM_MODEL=deepseek-flash-v4
LLM_TIMEOUT_MS=60000
LLM_MAX_TOKENS=2048
```

The user only needs to fill:

```env
LLM_BASE_URL=<provider base URL>
LLM_API_KEY=<provider API key>
```

If the actual DeepSeek Flash v4 model ID differs, the user may also update `LLM_MODEL`.

## 3. Architecture

The system has three layers.

### 3.1 Frontend interaction layer

The frontend renders a staged learning workspace. It converts generated content into cards, slot choices, phrase chips, sentence previews, and review panels.

The primary interaction is click/select/fill, not free-form chatting.

### 3.2 Server-side LLM API layer

The browser never calls the LLM provider directly. Next.js API routes read `.env.local` and call the provider server-side.

The OpenAI-compatible endpoint is:

```text
POST ${LLM_BASE_URL}/chat/completions
```

with:

```text
Authorization: Bearer ${LLM_API_KEY}
Content-Type: application/json
```

The LLM client will normalize trailing slashes in `LLM_BASE_URL`, apply request timeouts, parse `choices[0].message.content`, extract JSON even if wrapped in Markdown code fences, and return structured data to the API route.

### 3.3 Domain types and prompt layer

The app will define TypeScript domain types for every generated artifact:

- `StanceCard`
- `ArgumentCard`
- `ContentExpansion`
- `PhraseSuggestion`
- `ParagraphStructure`
- `SentenceSlot`
- `PolishResult`
- `ReviewResult`
- `PracticeState`

Each API route will ask the LLM for compact JSON, not long natural-language answers.

## 4. Page design

The main page is a three-column practice workspace.

```text
┌──────────────────────────────────────────────────────────────┐
│ Header: app title / current state / LLM config / save status  │
├──────────────────────┬──────────────────────┬────────────────┤
│ Left flow rail        │ Middle work area      │ Right preview   │
│                      │                      │                │
│ 1 Topic input         │ Current step cards    │ Paragraph       │
│ 2 Stance              │ Slot filling          │ Sentence roles  │
│ 3 Argument            │ Phrase choices        │ Used phrases    │
│ 4 Content             │ Manual inputs         │ Missing slots   │
│ 5 Structure           │                      │ Polish/review   │
│ 6 Sentence slots      │                      │                │
│ 7 Polish/review       │                      │                │
└──────────────────────┴──────────────────────┴────────────────┘
```

### 4.1 Components

The first implementation should include these components or equivalent focused modules:

- `PracticeToolbar`
  - Shows LLM configuration status.
  - Shows save status and last updated time.
  - Provides clear current practice action.

- `TopicInputPanel`
  - Accepts the IELTS Task 2 prompt.
  - Starts stance generation.

- `StanceCards`
  - Shows generated stance cards.
  - Each card includes Chinese explanation, English summary, recommendation, and risk.

- `ArgumentCards`
  - Shows arguments for the chosen stance.
  - Each card includes Chinese title, English claim, expansion difficulty, and suitable body paragraph placement.

- `ContentExpansionPanel`
  - Groups content by function: reason, mechanism, result, example, concession, rebuttal, conclusion.
  - Each content item provides simple, natural, and academic English versions.

- `StructureSelector`
  - Provides local fixed structures for the MVP:
    - causal development
    - progressive development
    - concession and rebuttal
    - example development
  - The selected structure determines the sentence function chain.

- `SentenceBuilder`
  - Shows sentence slots according to the selected structure.
  - Lets users fill slots by clicking generated content/phrases or by typing manually.

- `ParagraphPreview`
  - Shows the current paragraph in real time.
  - Labels sentence functions.
  - Shows used phrases and missing slots.

- `PolishAndReviewPanel`
  - Calls polish and review APIs.
  - Shows original paragraph, polished paragraph, changes, transferable expressions, and next training suggestions.

## 5. Local persistence

The MVP will save the current practice session in browser `localStorage`.

Storage key:

```ts
ielts-expression-scaffold:current-practice
```

Stored state:

```ts
PracticeState = {
  topic,
  selectedStance,
  selectedArgument,
  selectedContentItems,
  selectedStructure,
  sentenceSlots,
  paragraphDraft,
  polishResult,
  reviewResult,
  updatedAt
}
```

Persistence behavior:

- Load from localStorage on page mount.
- Auto-save after state changes with a small debounce.
- Ignore corrupted JSON safely.
- Show last saved time.
- Provide a clear-current-practice action.
- Do not store API keys in localStorage.

The first version stores only one current practice session. Practice history and personal expression libraries are out of scope.

## 6. API routes

The MVP uses one API route per generation task.

### 6.1 `POST /api/ielts/analyze`

Input:

- `topic`

Output:

- topic analysis
- stance cards

Example shape:

```json
{
  "analysis": {
    "questionType": "agree_disagree",
    "topic": "transport",
    "coreIssue": "whether private cars should be restricted"
  },
  "stances": [
    {
      "id": "partial_agree",
      "titleZh": "部分同意",
      "summaryEn": "Private car use should be restricted in dense urban areas, but not banned completely.",
      "explanationZh": "适合平衡公共利益和个人自由。",
      "recommended": true,
      "riskZh": "需要避免立场摇摆。"
    }
  ]
}
```

### 6.2 `POST /api/ielts/arguments`

Input:

- `topic`
- selected stance

Output:

- argument cards

### 6.3 `POST /api/ielts/content`

Input:

- `topic`
- selected stance
- selected argument

Output:

- content expansion groups with simple, natural, and academic expressions

### 6.4 `POST /api/ielts/phrases`

Input:

- `topic`
- selected argument
- current sentence function or slot

Output:

- phrase suggestions with Chinese meaning, usage note, and example sentence

### 6.5 `POST /api/ielts/polish`

Input:

- paragraph draft
- polish target

Output:

- polished paragraph
- change explanations

### 6.6 `POST /api/ielts/review`

Input:

- topic
- paragraph draft
- selected structure

Output:

- paragraph structure explanation
- sentence function review
- key phrases
- transferable patterns
- next training suggestions

## 7. Error handling

The frontend should distinguish these failures.

### 7.1 Configuration error

If `LLM_BASE_URL`, `LLM_API_KEY`, or `LLM_MODEL` is missing, API routes return a structured configuration error. The UI tells the user to fill `.env.local`.

### 7.2 Network or timeout error

If the provider cannot be reached or the timeout is exceeded, API routes return a structured provider error. The UI preserves current state and shows a retry-friendly message.

### 7.3 Authentication error

If the provider returns an authentication or permission error, the UI says the API key may be incorrect.

### 7.4 Model response format error

If the model returns non-JSON or invalid JSON, the API route returns a format error. The frontend reports that the model response was abnormal and asks the user to retry.

### 7.5 Invalid stage input

The frontend disables impossible actions, and the server still validates inputs. For example, generating arguments without a selected stance is invalid.

## 8. Data flow

```text
User action
→ React reads PracticeState
→ fetch /api/ielts/*
→ API route validates input and configuration
→ LLM client calls DeepSeek OpenAI-compatible endpoint
→ LLM returns compact JSON
→ API parses and returns typed response
→ React updates PracticeState
→ localStorage auto-saves
→ ParagraphPreview updates
```

## 9. MVP scope

### In scope

- Next.js + React + TypeScript project scaffold
- `.env.local` placeholder file
- OpenAI-compatible DeepSeek server-side LLM client
- Six staged API routes
- Three-column practice UI
- Stance, argument, content, phrase, polish, and review generation
- Sentence slot filling
- Real-time paragraph preview
- localStorage current-practice persistence
- Clear configuration and provider errors
- Build/typecheck verification

### Out of scope

- Login and multi-user system
- Database
- Multiple practice history entries
- Full essay builder
- IELTS Task 1
- Speaking module
- Real band scoring
- Personal expression library
- Server-side caching
- Payment or class management
- Complex animation

## 10. Testing and verification

Verification should include:

1. TypeScript checks.
2. Next.js build.
3. Missing-config UI state.
4. localStorage restore after refresh.
5. localStorage clear action.
6. Manual end-to-end practice with one IELTS Task 2 question:
   - generate stances
   - choose stance
   - generate arguments
   - choose argument
   - generate content
   - fill slots
   - preview paragraph
   - polish paragraph
   - review paragraph

## 11. Acceptance criteria

The MVP is complete when:

1. The user only needs to fill `LLM_BASE_URL` and `LLM_API_KEY` in `.env.local` to start using the app.
2. The app can guide a user from a Task 2 prompt to one complete body paragraph.
3. Each LLM call performs one small task rather than generating a full essay.
4. The interface is card/slot/preview based rather than chat based.
5. The preview updates as the user fills the paragraph.
6. Polish preserves the user's selected content and improves expression.
7. Review explains paragraph structure, sentence functions, key expressions, and next training suggestions.
8. Current practice state survives page refresh via localStorage.
9. Missing API configuration does not crash the app.
10. Typecheck and build pass.
