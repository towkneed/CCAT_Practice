# Question Bank Schema

The files listed in `BANK_PATHS` in `src/core.js` share the data contract between question authors and the practice engine. Test keys and question IDs must be unique across the combined banks.

## Top level

```json
{
  "schemaVersion": 1,
  "tests": {
    "test1": { "...": "..." }
  }
}
```

- `schemaVersion` — integer. Currently `1`.
- `tests` — object keyed by stable test identifier. Keys are not presented as titles and may be chosen for maintainability.

## Test object

Each test contains:

- `title` — non-empty display name.
- `description` — optional display description.
- `durationSeconds` — integer from 1 through 7200.
- `questions` — non-empty array of question objects.

The application discovers test objects dynamically. Adding a valid test should not require an application-code change.

## Question object

```json
{
  "id": "t1-q01",
  "category": "Numerical",
  "difficulty": "medium",
  "prompt": "Question text",
  "choices": ["Choice A", "Choice B", "Choice C"],
  "answer": 1,
  "explanation": "Why Choice B is correct."
}
```

- `id` — globally unique, non-empty string within the bank. IDs should remain stable once published.
- `category` — non-empty string used in result summaries.
- `difficulty` — exactly `easy`, `medium`, or `hard`.
- `prompt` — non-empty question text.
- `choices` — at least two non-empty strings. The UI supplies A/B/C/etc. labels; do not put those labels in the data.
- `answer` — zero-based integer index into `choices`.
- `explanation` — non-empty explanation shown only after completion.

## Optional spatial figure

A question that requires a visual stimulus may include a `figure` object:

```json
"figure": {
  "type": "svg",
  "src": "./assets/spatial/rotation-01.svg",
  "alt": "Reference shape followed by five candidate rotations."
}
```

The initial figure contract is deliberately narrow:

- `type` must be `svg`.
- `src` must be a relative `.svg` path directly under `./assets/spatial/`; remote URLs and arbitrary local paths are rejected.
- `alt` is required and must meaningfully describe the figure for accessibility.
- SVG files are repository-owned static assets. Do not embed scripts, remote resources, proprietary imagery, or copied assessment material.

Keeping figures as external static assets avoids placing executable SVG markup inside the question JSON and lets the browser render them through an image element rather than injecting markup into the document.

## Validation

`src/core.js` validates each source bank and the combined bank before a test can start; `npm run validate:bank` runs those same checks. Invalid banks fail closed and produce an actionable load error rather than beginning a partially defined test.

Schema validation is structural, not a substitute for content review. Automated checks cannot determine whether a verbal analogy is genuinely unambiguous or whether a keyed arithmetic answer was reasoned correctly.

## Content rules

Questions must be original. Do not copy, transcribe, memorize/reconstruct, scrape, or solicit questions from an actual CCAT administration or a proprietary preparation product.

Every published question should receive a second-pass content audit that independently solves it from the prompt and choices rather than trusting the existing `answer` field.
