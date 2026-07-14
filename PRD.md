# Moto — Product Requirements Document

**Status:** Draft  
**Platforms:** iOS and Android  
**Product type:** Personal quote discovery and collection app

## 1. Product summary

Moto helps people find, save, and revisit words that match how they feel. Users can explore a curated quote library, create private custom quotes, organize favorites, and receive one meaningful daily quote. Recommendations are personalized from a quick mood check-in; an optional astrology profile may later add another layer of personalization.

## 2. Problem

People often save inspiring quotes across screenshots, notes, and social apps, where they are difficult to rediscover. Quote apps can also feel generic: they show a random line without understanding whether someone wants calm, motivation, comfort, or confidence that day.

## 3. Target users

### Primary: the reflective daily user

Someone who enjoys quotes, journaling, affirmations, or small moments of reflection. They want a low-effort daily prompt and a personal collection they can return to.

### Secondary: the curator

Someone who actively collects sayings, lyrics-free excerpts, and personal reminders. They need a fast way to add, tag, search, and share their collection.

## 4. Goals

- Make saving and retrieving meaningful quotes effortless.
- Deliver a daily quote that feels relevant to the user’s current mood.
- Build a trusted, searchable personal quote library.
- Encourage a lightweight daily habit without requiring extensive setup.

## 5. Non-goals for v1

- Social networking, public profiles, comments, or follower feeds.
- AI-generated quotes presented as quotations from real people.
- Horoscope predictions or health/mental-health advice.
- Full journaling, meditation, or therapy functionality.

## 6. Core user experience

1. A new user chooses a few interests and notification preferences; astrology is clearly optional.
2. Each day, Moto presents a quote in the app and, if enabled, as a notification.
3. The user can optionally select a mood (for example: motivated, calm, sad, anxious, grateful, or reflective) to refine the recommendation.
4. The user can save the quote, add tags or notes, share it, or browse related quotes.
5. The user can add their own private quote and find it later through search, tags, collections, or favorites.

## 7. MVP requirements

### 7.1 Onboarding and account

- Support sign-in with Apple, Google, and email; allow limited guest use before account creation.
- Ask for preferred notification time and broad interests (e.g., motivation, love, growth, resilience).
- Explain why each optional personalization field is requested.
- Let the user change or skip all personalization choices later.

### 7.2 Quote library

- Provide a curated, licensed or public-domain database of quotes.
- Store quote text, author, source (when known), themes, mood tags, and attribution confidence.
- Browse by theme, author, and mood.
- Search quote text and author names.
- Show related quotes after opening a quote.
- Provide a clear report/correction path for inaccurate attribution.

### 7.3 Save, organize, and create

- Save/unsave quotes to a personal library.
- Create a custom quote with optional author, source, tags, and note; default visibility is private.
- Create and manage named collections (e.g., “Monday reset” or “Things to remember”).
- Search saved and custom quotes.
- Edit or delete only the user’s own custom quotes, notes, and collections.
- Share a quote as formatted text and a branded image card.

### 7.4 Mood personalization

- Offer an optional one-tap mood check-in from the Home screen.
- Initial moods: motivated, calm, hopeful, reflective, stressed, sad, grateful, and confident.
- Recommend daily and browse quotes using the current mood, selected interests, and saved-quote signals.
- Permit users to dismiss or request another recommendation, and use that feedback to improve future selections.
- Do not infer a medical condition or present recommendations as treatment.

### 7.5 Daily quote and notifications

- Surface one daily quote on the Home screen, refreshed according to the user’s local day.
- Allow the user to choose a daily delivery time, turn notifications off, and receive the quote only in-app.
- Avoid repeating a quote within 90 days unless the user explicitly revisits it.
- Fall back to a broadly relevant quote when there is insufficient personalization data.

### 7.6 Optional astrology personalization

- Offer astrology only as an opt-in preference, never as a requirement for recommendations.
- Collect only the minimum necessary data: zodiac sign, or birth date if the user chooses to provide it.
- Explain that astrology is for entertainment/personal reflection and can be disabled or deleted at any time.
- Use the selected sign to gently vary themes or presentation; it must not override mood selection or make consequential claims.
- Defer birth time/location, detailed charts, and compatibility features beyond the MVP.

## 8. Key screens

| Screen | Purpose | Essential actions |
| --- | --- | --- |
| Home | Daily quote and mood check-in | Save, share, choose mood, get another quote |
| Discover | Browse the quote database | Search, filter, open quote, save |
| Quote detail | Read and act on one quote | Save, tag, add note, share, view related |
| Library | Personal saved/custom quote collection | Search, filter, open collection |
| Add quote | Create a private custom quote | Enter text, author/source, tags, save |
| Collections | Organize saved quotes | Create, rename, add/remove quotes |
| Settings | Control personalization and privacy | Notification, mood, astrology, export/delete data |

## 9. Data and privacy requirements

- Treat saved quotes, custom quotes, notes, moods, and birth information as personal data.
- Encrypt data in transit and at rest; use platform-standard secure authentication.
- Make mood history private by default and never sell it or use it for advertising targeting.
- Provide account/data deletion and export controls.
- Request push-notification permission only after explaining the value and after a user has chosen a delivery preference.
- Publish an accessible privacy policy before launch.

## 10. Content quality requirements

- Establish a source policy covering public-domain works, licenses, and permitted quotations.
- Preserve attribution where known; mark unknown or disputed attribution rather than guessing.
- Use editorial review for the initial database and report handling for corrections.
- Exclude hateful, harmful, or contextually misleading content from default recommendations.

## 11. Success metrics

### Activation

- At least 60% of new users save a quote, complete a mood check-in, or add a custom quote in their first session.
- At least 40% of new users opt into a daily quote delivery method.

### Engagement

- Daily quote open rate among notification-enabled users.
- Quotes saved per weekly active user.
- Percentage of weekly active users who return to their library.
- Week-1 and week-4 retention.

### Quality and trust

- Quote report rate and median time to resolve reports.
- Recommendation dismiss/replace rate by mood.
- Astrology opt-in and opt-out rates, monitored for clarity and trust rather than maximization alone.

## 12. MVP acceptance criteria

- A user can discover, search, save, and later retrieve a quote on both iOS and Android.
- A user can create, edit, and delete a private custom quote.
- A user can choose a mood and receive a visibly relevant recommended quote.
- A user who enables notifications receives no more than one scheduled daily quote notification.
- A user can disable personalization and delete their astrology data without losing their saved quote library.
- All displayed editorial quotes have a source/attribution state.

## 13. Future opportunities

- Widgets and lock-screen quote surfaces.
- Home-screen streaks or gentle reflection prompts.
- Import quotes from notes or images with user review.
- Shared collections with invite-only collaborators.
- More nuanced astrology experiences, only after validating opt-in demand and privacy expectations.
- Personalized recap: frequently saved themes, favorite authors, and seasonal collections.

## 14. Open decisions

- What content sources and licensing budget will supply the initial quote catalog?
- Will Moto launch as free, freemium, or subscription-supported?
- What tone should daily quotes have when a user selects a difficult mood: comforting, energizing, or user-selectable?
- Is astrology a launch feature or a post-MVP experiment?
- What minimum accessibility standard and supported languages are required at launch?

