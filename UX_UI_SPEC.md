# Moto — MVP UX/UI Specification

**Status:** Draft · **Platforms:** iOS and Android · **Companion docs:** [PRD](./PRD.md), [TDD](./TDD.md)

## 1. Product experience

Moto should feel like opening a small, beautifully kept book of useful words: quiet, warm, personal, and never demanding. The product’s main job is to place one relevant quote in front of the user and make it effortless to keep or revisit it.

### Design principles

1. **The quote is the hero.** One primary idea per screen; generous space and readable typography.
2. **Personal, never presumptive.** Mood and astrology are opt-in inputs, explained plainly, and easy to change.
3. **A daily ritual without pressure.** No streak guilt, urgent badges, or intrusive prompts.
4. **Collecting must be instant.** Save is always visible; organization is available but never required.
5. **Warm clarity over decoration.** Use a restrained visual system; motion supports orientation, not novelty.

## 2. MVP information architecture

```mermaid
flowchart TD
  A[Launch] --> B{Signed in and onboarded?}
  B -->|No| C[Welcome]
  C --> D[Sign in or continue as guest]
  D --> E[Choose interests]
  E --> F[Daily-quote preference]
  F --> G[Astrology optional]
  G --> H[Home]
  B -->|Yes| H
  H --> I[Quote detail]
  H --> J[Mood picker]
  H --> K[Discover]
  H --> L[Library]
  H --> M[Settings]
  K --> I
  L --> I
  L --> N[Collection detail]
  L --> O[Add custom quote]
  M --> P[Notifications]
  M --> Q[Privacy and personalization]
```

### App navigation

| Level | Destination | Purpose |
| --- | --- | --- |
| Root | Authentication / onboarding | Establish a guest or signed-in account and preferences |
| Tab 1 | Home | Daily quote, mood check-in, and a quick action to save/share |
| Tab 2 | Discover | Search and browse the editorial quote library |
| Tab 3 | Library | Saved quotes, custom quotes, and collections |
| Tab 4 | Settings | Account, daily quote delivery, personalization, and privacy |
| Modal/detail | Quote, collection, add/edit quote | Focused tasks without losing tab context |

## 3. Core user flows

### 3.1 First-use flow

```mermaid
sequenceDiagram
  participant U as User
  participant M as Moto
  U->>M: Opens app
  M->>U: Welcome: “A few words for your day.”
  U->>M: Continues as guest or signs in
  M->>U: Selects up to five interests
  U->>M: Chooses interests or skips
  M->>U: Explains daily quote notifications
  U->>M: Selects time / not now
  M->>U: Offers astrology as optional reflection preference
  U->>M: Skips or opts in
  M->>U: Shows first daily quote on Home
```

**Rules**

- “Continue as guest” is visually equal to sign-in; users should not feel blocked.
- Ask for notification permission only after the user chooses a time and taps “Enable daily quote.”
- Astrology appears after the core experience and includes “Not for me.” It does not block completion.
- The first Home quote includes a subtle one-line cue: “Save words you want to return to.”

### 3.2 Daily quote and mood flow

1. User opens Home and sees today’s quote, author, attribution state where needed, and Save/Share actions.
2. User taps **How are you feeling?**
3. A bottom sheet offers mood chips: Motivated, Calm, Hopeful, Reflective, Stressed, Sad, Grateful, Confident.
4. User selects one mood; the sheet closes and Home gently refreshes with a relevant quote.
5. The card states the reason without overclaiming: “Picked for a reflective moment.”
6. User can tap **Another quote** once. This is feedback, not an endless feed.

### 3.3 Save and organize flow

1. User taps the bookmark icon on any quote.
2. Icon fills immediately and a toast says “Saved to your library” with **Add to collection**.
3. Choosing the toast opens a compact picker with existing collections and **New collection**.
4. Notes belong to Quote Detail, not the quick save action, keeping saving one tap.

### 3.4 Create a custom quote flow

1. User taps **Add quote** in Library.
2. The form prioritizes the quote text, then optional author/source and topic tags.
3. Save creates a private quote and opens its detail page with confirmation.
4. The user can edit/delete only their own quote; destructive delete requires confirmation.

## 4. Low-fidelity wireframes

These are structural wireframes, not final visual layouts. The same content order applies on iOS and Android; platform-native back affordances and safe areas must be respected.

### 4.1 Home

```text
┌──────────────────────────────────┐
│ Moto                         ◌    │
│ Tuesday, July 14                  │
│                                  │
│ Good morning                      │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ “What you do today can       │ │
│ │  improve all your tomorrows.”│ │
│ │                              │ │
│ │ — Ralph Marston              │ │
│ │                              │ │
│ │  ♧ Save           ↗ Share    │ │
│ └──────────────────────────────┘ │
│ Picked for a calm moment          │
│                                  │
│ How are you feeling?              │
│ [ Calm ] [ Motivated ] [ More ]   │
│                                  │
│              Another quote  →     │
│                                  │
│ ──────────────────────────────── │
│   Home     Discover  Library  Me  │
└──────────────────────────────────┘
```

**Behavior:** Quote card opens Quote Detail. Save is one tap and uses haptic confirmation. “More” opens the full mood sheet. “Another quote” is shown after mood selection or when a user dismisses the daily choice.

### 4.2 Discover

```text
┌──────────────────────────────────┐
│ Discover                          │
│ [ 🔍 Search quotes or authors ]   │
│                                  │
│ Browse by feeling                  │
│ [Growth] [Calm] [Love] [Resilience]│
│                                  │
│ For a hopeful day                  │
│ ┌──────────────────────────────┐ │
│ │ “Hope is being able to see…” │ │
│ │ — Desmond Tutu          ♧    │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ “The best way out is always…”│ │
│ │ — Robert Frost          ♧    │ │
│ └──────────────────────────────┘ │
│                                  │
│   Home     Discover  Library  Me  │
└──────────────────────────────────┘
```

**Behavior:** Search opens a focused search state with recent searches (kept on device) and results as the user types after a 300 ms debounce. Filters are multi-select in a bottom sheet. Result cards show only one line of attribution; full source appears in detail.

### 4.3 Quote detail

```text
┌──────────────────────────────────┐
│ ‹ Back                     •••    │
│                                  │
│                                  │
│ “What you do today can improve    │
│  all your tomorrows.”              │
│                                  │
│ — Ralph Marston                    │
│   Source / attribution             │
│                                  │
│ [ ♧ Saved ]       [ ↗ Share ]     │
│                                  │
│ Add a private note                 │
│ ┌──────────────────────────────┐ │
│ │ I want to remember this…     │ │
│ └──────────────────────────────┘ │
│                                  │
│ Related quotes                     │
│  → Small actions                   │
└──────────────────────────────────┘
```

**Behavior:** The overflow menu includes Add to collection, Report attribution, and—only for user-created quotes—Edit and Delete. A note saves on blur or an explicit Done action; the user sees save state. Sharing opens the native OS share sheet with plain text first, then a rendered card option.

### 4.4 Library

```text
┌──────────────────────────────────┐
│ Library                 + Add quote│
│ [ 🔍 Search your library ]         │
│ [Saved 24] [Custom 3] [Collections]│
│                                  │
│ Collections                        │
│ ┌───────────┐  ┌───────────────┐ │
│ │ Monday    │  │ Things to     │ │
│ │ reset  7  │  │ remember  12  │ │
│ └───────────┘  └───────────────┘ │
│                                  │
│ Recently saved                     │
│ “The future depends on…” — Gandhi │
│ “No rain, no flowers.”       ♧    │
│                                  │
│   Home     Discover  Library  Me  │
└──────────────────────────────────┘
```

**Empty state:** “Your library is waiting for a few good words.” Primary action: **Discover quotes**. Secondary action: **Add your own**.

### 4.5 Add custom quote

```text
┌──────────────────────────────────┐
│ Cancel             Add a quote    │
│                                  │
│ Quote *                            │
│ ┌──────────────────────────────┐ │
│ │ Write words you want to keep │ │
│ │                              │ │
│ └──────────────────────────────┘ │
│ 0 / 2,000                          │
│                                  │
│ Author (optional)                  │
│ [ e.g. My grandmother            ] │
│ Source (optional)                  │
│ [ e.g. 2024 journal               ] │
│ Topics (optional)                  │
│ [Growth] [Family] [+ Add]          │
│                                  │
│ [                 Save quote     ]│
└──────────────────────────────────┘
```

**Behavior:** Save is disabled until text is non-empty. Show remaining character count after 1,800 characters. State explicitly: “Only you can see custom quotes.”

### 4.6 Settings and privacy

```text
┌──────────────────────────────────┐
│ Settings                           │
│ Account                             │
│  Sign in to protect your library → │
│                                  │
│ Daily quote                        │
│  Notifications                 →   │
│  Delivery time      8:00 AM     →  │
│                                  │
│ Personalization                    │
│  Your interests                 →  │
│  Astrology (optional)           →  │
│                                  │
│ Privacy                            │
│  Export my data                 →  │
│  Delete my account              →  │
└──────────────────────────────────┘
```

## 5. Visual design system

### Brand direction

**Mood:** a contemporary literary journal—warm paper, soft ink, one quiet optimistic accent. Avoid mystical visual clichés even when astrology is enabled; the product is reflection-first, not horoscope-first.

### Color tokens

| Token | Light value | Intended use |
| --- | --- | --- |
| `canvas` | `#FAF8F3` | App background |
| `surface` | `#FFFFFF` | Cards, sheets, input fields |
| `ink` | `#22211F` | Primary text/icons |
| `muted` | `#6E6A63` | Supporting text |
| `line` | `#E7E1D8` | Borders/dividers |
| `accent` | `#4E6B5A` | Primary action, selected states |
| `accent-soft` | `#E4ECE5` | Chips and success feedback |
| `warm` | `#C77452` | Small highlights; not for destructive actions |
| `danger` | `#B3261E` | Destructive actions/errors |

Dark mode uses near-black `#171716`, warm dark surface `#24231F`, off-white text `#F5F1E9`, and a lighter accessible accent `#A8C8AF`. Verify every text/background pairing meets 4.5:1 contrast at its rendered size.

### Typography

Use a platform-supported serif for quote display (e.g., **Source Serif 4**) and an accessible sans serif for UI (e.g., **Inter**). Fall back to system fonts if custom font loading fails.

| Token | Font / size / line height | Use |
| --- | --- | --- |
| `quote-display` | Serif, 32 / 42, semibold | Quote Detail quote |
| `quote-card` | Serif, 24 / 32, semibold | Home and discovery cards |
| `title` | Sans, 28 / 34, semibold | Screen titles |
| `body` | Sans, 16 / 24, regular | Standard copy |
| `label` | Sans, 14 / 20, medium | Buttons, chips, metadata |
| `caption` | Sans, 12 / 16, regular | Source, supporting information |

Honor device text scaling through at least 200%; cards expand vertically and never truncate a quote solely to preserve layout.

### Layout and components

- 4 pt spacing grid; screen gutters 20 pt; standard vertical section gap 28 pt.
- Cards: 16 pt radius, 1 pt `line` border, no heavy shadow. Home’s daily quote card may use `accent-soft` background.
- Primary button: 52 pt minimum height, 14 pt radius, `accent` fill, white label.
- Secondary button: transparent/surface with visible border. Tertiary actions are text buttons with a 44×44 pt touch target.
- Mood/topic chips: 36 pt minimum height; selected state uses `accent-soft`, visible checkmark, and text—not color alone.
- Bookmark icon is outlined when unsaved and filled when saved, with an accessible label that changes from “Save quote” to “Remove saved quote.”

### Motion and feedback

- Use 150–200 ms ease-out transitions for card actions and sheets.
- Save uses a light haptic confirmation and a temporary toast; do not animate the quote away.
- Respect “Reduce Motion”; replace movement with opacity changes.
- Loading uses a quote-card skeleton with fixed approximate text lines, not a spinner alone.

## 6. Content and interaction specification

### Essential copy

| Moment | Copy |
| --- | --- |
| Welcome | “A few words for your day.” |
| Mood prompt | “How are you feeling?” |
| Mood explanation | “Choose a feeling to shape today’s quote. You can skip this anytime.” |
| Notification pre-prompt | “Choose a moment for your daily quote.” |
| Astrology pre-prompt | “Optional: add your sign for a small extra layer of reflection. You can remove it anytime.” |
| Custom quote privacy | “Only you can see custom quotes.” |
| Saved toast | “Saved to your library” |
| No results | “No quotes found. Try a different word or browse a feeling.” |
| Attribution status | “Attribution is unverified” / “Attribution is disputed” |

### States to design and build

| Area | Required states |
| --- | --- |
| Home | Loading, first daily quote, mood-selected quote, offline cached quote, no recommendation fallback, notification deep link |
| Discover | Default browse, search typing, filters selected, no results, API error, offline cached results |
| Save | Unsaved, saving, saved, failed save with retry |
| Library | Empty, saved list, custom quote list, collection picker, search no results |
| Forms | Empty, valid, field error, submitting, saved, delete confirmation |
| Account | Guest, authenticated, expired session, sign-in prompt during account-protection action |
| Privacy | Astrology off/on, delete birth data confirmation, export pending/ready, account deletion confirmation |

### Accessibility requirements

- Every icon-only action has a programmatic label and 44×44 pt target.
- Preserve logical screen-reader order: title → quote → author/source → actions → related content.
- Quote cards announce saved state and attribution status.
- Do not convey selected mood, errors, or save status with color only.
- Form errors are announced and placed adjacent to their fields.
- Support keyboard navigation on Android hardware keyboards and external iPad keyboards.

## 7. Prototype and validation plan

### Prototype scope

Create a clickable, mobile-first prototype covering:

1. Welcome → guest/sign-in choice → interests → notification pre-prompt → Home.
2. Home → mood picker → personalized quote → save → add to collection.
3. Discover → search/filter → Quote Detail → share.
4. Library → add custom quote → edit/delete confirmation.
5. Settings → astrology explanation → disable/delete data.

### Five-user usability study

Recruit people who regularly save quotes, affirmations, notes, or social posts. Do not explain the navigation before tasks.

| Task | Success signal |
| --- | --- |
| Find a quote for a stressful day | Selects a mood and interprets the recommendation correctly |
| Keep a quote for later | Saves it in one attempt and can find it in Library |
| Put it in “Monday reset” | Finds collection action and creates/selects collection |
| Add a personal reminder | Creates a custom quote and understands it is private |
| Stop astrology personalization | Finds setting and understands the result |

Measure completion rate, time on task, navigation errors, and a 1–5 ease rating. Treat any task with fewer than 4/5 unassisted completions as a redesign priority. Specifically watch for whether users understand that **Save** is distinct from **Share**, whether Library is discoverable, and whether astrology feels optional.

## 8. Developer handoff checklist

- Create tokens from the color, typography, spacing, radius, and motion specifications.
- Build reusable `QuoteCard`, `QuoteActions`, `MoodPicker`, `TopicChip`, `EmptyState`, `SearchField`, `CollectionPicker`, and `SettingsRow` components before assembling screens.
- Map every screen state in Section 6 to an Expo Router route and API loading/error state.
- Add deep-link behavior for notification → Quote Detail.
- Use real-length quote samples, long author names, unknown attribution, and 200% text size in visual QA.
- Test iPhone small/large sizes and a compact/large Android device before accepting a screen.
- Keep copy and accessibility labels centralized for eventual localization.

## 9. Product decisions to validate before high-fidelity UI

1. Whether the Home daily card should contain the full quote in notifications or only a privacy-preserving prompt.
2. Whether custom quotes can use an author name or should instead say “Personal quote” by default.
3. Whether the product’s initial content catalog includes enough licensed quotes to make author/source browsing valuable at launch.
4. Whether astrology remains a feature-flagged post-MVP setting; the recommended answer is **yes** until core daily-quote retention is validated.
