# CLAUDE.md - Interactive TED Video Platform

## Project Overview

An interactive video learning platform built on **Next.js 14** that transforms TED talks into engaging learning experiences. The platform pauses videos at configurable timestamps to present interactive activities including AI-powered discussions, quizzes, written reflections, gesture recognition (via webcam/MediaPipe), and speech activities (via Web Speech API). AI features support both Anthropic Claude and OpenAI backends with a mock fallback for development without API keys.

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript (strict mode)
- **UI**: React 18, Tailwind CSS 3.4, Lucide React icons
- **State Management**: Zustand (single store at `src/store/useVideoStore.ts`)
- **Video Player**: react-player (YouTube, Vimeo, direct video URLs)
- **Gesture Recognition**: MediaPipe Hands + Camera Utils (loaded dynamically from CDN)
- **Speech Recognition**: Web Speech API (browser-native, Chrome/Edge)
- **AI Integration**: Anthropic Claude API and OpenAI API via direct `fetch` calls (no SDK wrappers used in API routes)
- **Utilities**: uuid, clsx, tailwind-merge

## Directory Structure

```
src/
├── app/                          # Next.js App Router pages & API routes
│   ├── layout.tsx                # Root layout (header nav, footer, global styles)
│   ├── page.tsx                  # Home page (hero, features, featured video)
│   ├── globals.css               # Tailwind + custom CSS (video player, chat, gestures)
│   ├── library/page.tsx          # Video library with search and tag filtering
│   ├── editor/page.tsx           # Interactive node editor (create activities on videos)
│   ├── progress/page.tsx         # User progress dashboard (mock data currently)
│   ├── watch/[id]/page.tsx       # Video watch page with interactive player + sidebar
│   └── api/
│       ├── chat/route.ts         # AI discussion endpoint (Anthropic/OpenAI/mock)
│       ├── analyze-speech/route.ts    # Speech analysis endpoint
│       └── reflection-feedback/route.ts # Reflection feedback endpoint
├── components/
│   ├── VideoPlayer/
│   │   ├── InteractiveVideoPlayer.tsx  # Main player with node detection + keyboard shortcuts
│   │   ├── NodeMarker.tsx              # Timeline node markers with tooltips
│   │   └── index.ts                    # Barrel export
│   └── Activities/
│       ├── ActivityOverlay.tsx    # Overlay container that routes to correct activity
│       ├── QuizActivity.tsx       # Multi-question quiz with scoring
│       ├── DiscussionActivity.tsx  # AI chat interface with exchange tracking
│       ├── GestureActivity.tsx    # Webcam gesture detection with MediaPipe
│       ├── SpeechActivity.tsx     # Speech recording with keyword detection
│       ├── ReflectionActivity.tsx  # Written reflection with word counting
│       └── index.ts               # Barrel export
├── data/
│   └── sampleVideos.ts           # Sample TED talk data with pre-configured nodes
├── store/
│   └── useVideoStore.ts          # Zustand store (video, player, editor, chat, progress, UI state)
└── types/
    └── index.ts                  # All TypeScript interfaces and types
```

## Key Architecture Patterns

### Interactive Node System
The core abstraction is the `InteractiveNode` — a point on a video timeline where playback pauses and an activity is presented. Each node has:
- A `timestamp` (seconds) for when to trigger
- An `Activity` containing a `type` and a discriminated union `ActivityConfig`
- Activity types: `quiz`, `discussion`, `reflection`, `gesture`, `speech`, `combined`

### State Management
All state lives in a single Zustand store (`useVideoStore`). Sections:
- **Video state**: current video, video list, CRUD operations
- **Player state**: playback, time, volume, active node, activity visibility
- **Node management**: add/update/delete nodes within videos
- **Editor state**: node creation/editing UI
- **Chat state**: message list for AI discussions
- **User progress**: completed nodes, scores, overall progress
- **UI state**: chat panel visibility, webcam activation

### AI API Pattern
All three API routes (`/api/chat`, `/api/analyze-speech`, `/api/reflection-feedback`) share the same pattern:
1. Check for `ANTHROPIC_API_KEY` env var → use Anthropic Claude API
2. Else check for `OPENAI_API_KEY` → use OpenAI API
3. Else return a mock/fallback response for development
- All routes use direct `fetch` calls to provider APIs (not the Vercel AI SDK's streaming)
- Claude model used: `claude-3-haiku-20240307`; OpenAI model used: `gpt-3.5-turbo`

### Component Conventions
- All interactive components use `'use client'` directive
- The root layout (`layout.tsx`) is a server component
- Components use inline TypeScript interfaces (not separate type files) for props
- Barrel exports via `index.ts` files in component directories
- `ActivityOverlay` uses `as any` casts for activity config routing (known tech debt)

## Development Commands

```bash
npm run dev          # Start development server (Next.js)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint (eslint-config-next)
npm run type-check   # TypeScript type checking (tsc --noEmit)
```

**Note**: No lock file exists — run `npm install` before first use.

## Environment Variables

Copy `.env.example` to `.env.local`. At least one AI key is needed for AI features; without either, mock responses are returned.

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Optional | Anthropic API key (preferred AI provider) |
| `OPENAI_API_KEY` | Optional | OpenAI API key (fallback AI provider) |
| `DATABASE_URL` | Optional | PostgreSQL URL (not yet implemented) |
| `NEXTAUTH_SECRET` | Optional | NextAuth secret (not yet implemented) |
| `NEXTAUTH_URL` | Optional | NextAuth URL (not yet implemented) |

## Path Aliases

TypeScript path alias `@/*` maps to `./src/*` (configured in `tsconfig.json`). Always use `@/` imports instead of relative paths.

## Styling Conventions

- **Tailwind CSS** for all styling; custom utility classes defined in `globals.css`
- Custom theme colors: `ted-red` (#E62B1E), `ted-dark` (#1A1A1A)
- Reusable CSS classes: `.btn-primary`, `.btn-secondary`, `.card` (defined via `@apply` in globals.css)
- Custom CSS for: `.video-container`, `.node-marker`, `.activity-overlay`, `.chat-container`, `.chat-message`, `.gesture-canvas`, `.speech-indicator`, `.timeline`
- Dark theme only — background is `#0a0a0a`, text is white

## Key Conventions for AI Assistants

1. **All pages are client components** except the root layout. Use `'use client'` for any new page or component with interactivity.
2. **Type definitions** go in `src/types/index.ts`. The `ActivityConfig` union is discriminated by the `type` field.
3. **New activity types** require: adding the type to `ActivityType` union, creating a config interface, adding a component in `src/components/Activities/`, updating `ActivityOverlay.tsx` switch, and updating the barrel export.
4. **API routes** follow Next.js App Router convention (`route.ts` with exported `POST` function). All AI routes should support the three-tier provider fallback pattern (Anthropic → OpenAI → mock).
5. **State changes** go through Zustand actions — never mutate state directly. The store keeps video data and player state separate.
6. **No database** is connected yet. Video data comes from `src/data/sampleVideos.ts`. User progress on the `/progress` page uses hardcoded mock data.
7. **No authentication** is implemented. The `UserProgress.odId` field is hardcoded to `'user-1'`.
8. **No testing framework** is set up. There are no test files.
9. **Image domains** for `next/config.js`: `img.youtube.com`, `i.ytimg.com`, `pi.tedcdn.com`. Add new domains there if loading external images.
10. **Webpack fallback**: `fs: false` is configured in `next.config.js` to support MediaPipe/TensorFlow imports.
11. **Browser APIs**: Gesture recognition requires webcam permission; speech recognition requires microphone permission and only works in Chrome/Edge. Components handle permission errors gracefully with skip options.
