# The Intelligent Bistro

**Viridien AI Full-Stack Engineering Internship Challenge**
Submitted by **Di Mu**

A high-fidelity, AI-powered mobile restaurant ordering experience built with React Native (Expo) and a Node.js backend. Guests browse an Italian menu, chat with an AI waiter in natural language, manage their cart, and optionally create an account to persist their order history across sessions.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [UI Experience & Usability](#ui-experience--usability)
3. [AI-Driven Cart Interactions](#ai-driven-cart-interactions)
4. [Authentication & Data Persistence](#authentication--data-persistence)
5. [Code Structure](#code-structure)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [API Reference](#api-reference)

---

## Architecture Overview

```mermaid
graph TD
    subgraph Mobile["Mobile App (Expo / React Native)"]
        direction TB
        MenuScreen["Menu Screen\nBrowse items + DrinkCard variants"]
        ChatScreen["Chat Screen\nConversational AI interface"]
        OrdersScreen["Orders Screen\nCart + Order History + Auth"]
        CartSheet["CartSheet (Bottom Sheet)\nCart summary + AI wine recommendation"]
        CartCtx["CartContext (useReducer)\nShared cart state"]
        AuthCtx["AuthContext\nSupabase session management"]

        MenuScreen -->|opens| CartSheet
        ChatScreen --> CartCtx
        OrdersScreen --> CartCtx
        OrdersScreen --> AuthCtx
        CartSheet --> CartCtx
        MenuScreen --> AuthCtx
    end

    subgraph Supabase["Supabase (PostgreSQL)"]
        AuthService["Auth\nEmail + password sign-up / sign-in"]
        OrdersTable["orders table\nPersistent order history per user"]
    end

    subgraph Backend["Backend (Node.js / Express)"]
        direction TB
        ChatRoute["POST /api/chat\nNatural language → JSON actions"]
        RecommendRoute["POST /api/recommend\nCart items → Wine suggestion"]
        MenuRoute["GET /api/menu\nFull menu data"]
        ClaudeChat["Claude claude-sonnet-4-6\n(chat)"]
        ClaudeSommelier["Claude claude-sonnet-4-6\n(sommelier)"]
        MockAI["Rule-based Mock AI\n(no-key fallback)"]

        ChatRoute -->|API key present| ClaudeChat
        ChatRoute -->|no API key| MockAI
        RecommendRoute -->|API key present| ClaudeSommelier
        RecommendRoute -->|no API key| MockAI
    end

    AuthCtx <-->|signUp / signIn / signOut| AuthService
    CartCtx -->|placeOrder (logged in)| OrdersTable
    CartCtx -->|fetch on login| OrdersTable
    ChatScreen -->|POST message + cart state| ChatRoute
    CartSheet -->|POST cart items| RecommendRoute
    MenuScreen -->|GET| MenuRoute
```

---

## UI Experience & Usability

### Design Language
The app uses a **dark premium theme** — near-black backgrounds (`#0a0a0a`), warm gold accents (`#D4A853`), and off-white typography (`#F5F0E8`) — evoking a fine-dining atmosphere. Every interactive element has clearly calibrated active opacity and visual feedback.

### Three-Tab Navigation
| Tab | Purpose |
|-----|---------|
| **Menu** | Browse all dishes by category; tap the cart bar to open the cart sheet |
| **AI Order** | Conversational ordering interface with suggestion chips |
| **Orders** | Live cart, order history, and account management in one place |

### Menu Screen
- Items are grouped by category with section headers.
- **`MenuCard`** — food items with real Unsplash photos, truncated descriptions that expand with a "More ▼ / Less ▲" toggle when content overflows two lines (detected via `onTextLayout`).
- **`DrinkCard`** — wines rendered as a single card per label with glass / bottle variant selectors and individual add-to-cart state per variant.
- A persistent **cart bar** at the bottom shows the current item count and total; tapping it slides up the `CartSheet`.
- **Sign in button** in the top-right corner when logged out; replaced by a username badge when logged in. Tapping the badge shows a sign-out prompt.

### CartSheet (Bottom Sheet)
- Animated `Animated.Value` spring/timing slide-up overlay with a darkened backdrop.
- Displays all cart items, a tax breakdown (10%), and the Place Order button.
- Automatically triggers an **AI sommelier recommendation** (debounced 600 ms) whenever the food items in the cart change; the card disappears once the suggested wine is already in the cart.

### AI Chat Screen
- Full conversational history with distinct user/AI bubble styling.
- Horizontal scrollable **quick-reply chips** for common intents.
- AI responses can include interactive **`SuggestCard`** components — thumbnail, price, and a one-tap "Add" button that turns green on activation.
- A "Thinking…" typing indicator with spinner appears while awaiting the API response.

### Orders Screen
- Merges the live cart and order history into one tab to reduce navigation friction.
- Order history cards show a full subtotal / tax / total paid breakdown consistent with the cart view.
- Cards collapse to three items by default with a "+N more ▼" expansion toggle.
- Uses real food photos (same Unsplash URLs stored per item) for consistency with the menu.
- **Account card** at the top handles sign-in, sign-up, and sign-out without leaving the screen.

---

## AI-Driven Cart Interactions

### Action Schema
Every response from `/api/chat` returns:
```json
{
  "message": "Human-readable assistant reply",
  "actions": [
    {
      "type": "ADD_ITEM | REMOVE_ITEM | UPDATE_QUANTITY | CLEAR_CART | SUGGEST_ITEM",
      "itemId": "menu-item-id",
      "itemName": "Display name",
      "quantity": 2
    }
  ]
}
```

### Action Types
| Type | Trigger | Client Behaviour |
|------|---------|-----------------|
| `ADD_ITEM` | Guest explicitly asks to add something | Immediately added to cart via `applyAIActions`; shown as a green confirmation tag in the bubble |
| `SUGGEST_ITEM` | AI proactively recommends (e.g. "What do you recommend?") | Rendered as an interactive `SuggestCard` — guest taps to add; never auto-applied |
| `REMOVE_ITEM` | "Remove the pasta" | Item removed from cart |
| `UPDATE_QUANTITY` | "Change the burger to 2" | Quantity updated |
| `CLEAR_CART` | "Clear my cart" | All items removed |

### Fuzzy Matching
The system prompt instructs Claude to map colloquial language to exact menu IDs:
- "steak" → `Bistecca alla Fiorentina`
- "fizzy water" → `San Pellegrino`
- "a glass of red" → Chianti glass variant (`bev-g03`)

### Conversation Memory
The client maintains a rolling `conversationHistory` (capped at the last 20 turns) sent with every request, so the AI can resolve references like "actually make that two" correctly.

### Wine Recommendation Engine (`/api/recommend`)
A separate, purpose-built endpoint acts as an AI sommelier:
- Sends the current food items and the available wines-by-glass to Claude with a tight sommelier persona prompt.
- Falls back to rule-based logic (beef → Barolo, seafood → Pinot Grigio, pasta/pizza → Chianti, default → Prosecco) when no API key is present or the Claude call fails.
- Returns `{ item, reason }` — the full menu item object plus a one-sentence pairing note displayed in the CartSheet recommendation card.

### Graceful Degradation
Both AI endpoints fall back to a rule-based mock engine when `ANTHROPIC_API_KEY` is absent or invalid, so the app is fully functional without credentials.

---

## Authentication & Data Persistence

### Overview
Authentication and order persistence are handled entirely through **Supabase** (hosted PostgreSQL + Auth), called directly from the frontend via `@supabase/supabase-js`. The Express backend is not involved in auth or storage.

### Auth Flow
- **Sign up** — email + password + username. Username is stored in `user_metadata.display_name`.
- **Sign in** — email + password via `supabase.auth.signInWithPassword`.
- **Guest mode** — fully supported. Guests can browse and order without an account; their session history is local only.
- The auth state is managed in `AuthContext` via `supabase.auth.onAuthStateChange`, which keeps the session reactive across all screens.

### Order Persistence
| State | Behaviour |
|-------|-----------|
| Logged in | Orders written to Supabase `orders` table on checkout; fetched back on every login |
| Logged out / guest | Orders stored in `CartContext` reducer state only (cleared on app restart) |

### Database Schema
```sql
create table orders (
  id         uuid      default gen_random_uuid() primary key,
  user_id    uuid      references auth.users(id) null,
  items      jsonb     not null,
  total      numeric   not null,
  placed_at  timestamp with time zone default now()
);
```

Row Level Security is enabled: users can only read their own orders; anyone (including guests) can insert.

---

## Code Structure

```
The Intelligent Bistro/
├── start.sh                        # One-command launcher (backend + frontend)
│
├── backend/
│   ├── .env                        # API key (gitignored)
│   ├── .env.example
│   └── src/
│       ├── server.js               # Express entry point, CORS, routes
│       ├── data/
│       │   └── menu.js             # Full menu (categories, variants, Unsplash images)
│       ├── routes/
│       │   ├── chat.js             # POST /api/chat — Claude or mock AI
│       │   ├── recommend.js        # POST /api/recommend — sommelier endpoint
│       │   └── menu.js             # GET /api/menu
│       └── utils/
│           └── mockAI.js           # Rule-based NLP fallback
│
└── frontend/
    ├── app/
    │   ├── _layout.js              # Root layout, AuthProvider + deep link handler
    │   └── (tabs)/
    │       ├── _layout.js          # Tab bar with cart badge
    │       ├── index.js            # Menu tab
    │       ├── chat.js             # AI Chat tab
    │       └── cart.js             # Orders tab
    └── src/
        ├── config/
        │   ├── api.js              # Base URL (Android emulator vs physical iOS)
        │   └── supabase.js         # Supabase client initialisation
        ├── context/
        │   ├── AuthContext.js      # Supabase session, signIn / signUp / signOut
        │   ├── CartContext.js      # useReducer cart state + Supabase order sync
        │   └── MenuContext.js      # Menu data fetched once on mount
        ├── components/
        │   ├── MenuCard.js         # Food item card with expand/collapse description
        │   ├── DrinkCard.js        # Drink card with glass/bottle variant rows
        │   ├── CartItem.js         # Cart row with quantity stepper
        │   ├── CartSheet.js        # Animated bottom sheet + AI wine recommendation
        │   └── ChatBubble.js       # Message bubble with SuggestCard sub-component
        └── screens/
            ├── MenuScreen.js       # Category list, CartSheet, auth badge
            ├── ChatScreen.js       # FlatList messages, input bar, suggestion chips
            └── CartScreen.js       # Current order + order history + AuthCard
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- [Expo Go](https://expo.dev/go) on your iOS or Android device (or an emulator)

### 1. Clone & install dependencies

```bash
# Backend
cd "The Intelligent Bistro/backend"
npm install

# Frontend
cd "The Intelligent Bistro/frontend"
npm install
```

### 2. Configure environment

```bash
cd "The Intelligent Bistro/backend"
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

> The app works without a key — it falls back to a rule-based mock AI automatically.

### 3. Configure the frontend API URL

If running on a **physical device**, update `frontend/src/config/api.js` with your machine's local IP:

```js
return "http://<YOUR_LOCAL_IP>:3001";
```

For an **iOS simulator** or **Android emulator**, the existing defaults (`localhost` / `10.0.2.2`) work without changes.

### 4. Start both servers

**Option A — single script:**
```bash
cd "The Intelligent Bistro"
chmod +x start.sh
./start.sh
```

**Option B — two terminals:**
```bash
# Terminal 1 — backend
cd "The Intelligent Bistro/backend"
npm start

# Terminal 2 — frontend
cd "The Intelligent Bistro/frontend"
npx expo start
```

Scan the QR code in the Expo CLI output with Expo Go, or press `i` for iOS simulator / `a` for Android emulator.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | No | Enables live Claude AI; falls back to mock if absent |
| `PORT` | No | Backend port (default: `3001`) |

> Supabase credentials (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) are embedded in `frontend/src/config/supabase.js`. The anon key is safe to expose client-side — access is controlled by Row Level Security policies on the database.

---

## API Reference

### `POST /api/chat`
Process a natural language message and return cart actions.

**Request**
```json
{
  "message": "Add a Bistecca and a glass of Barolo",
  "cartItems": [{ "id": "ent-001", "name": "Bistecca", "price": 42, "quantity": 1 }],
  "conversationHistory": []
}
```

**Response**
```json
{
  "message": "Great choices! I've added the Bistecca alla Fiorentina and a glass of Barolo to your cart.",
  "actions": [
    { "type": "ADD_ITEM", "itemId": "ent-001", "itemName": "Bistecca alla Fiorentina", "quantity": 1 },
    { "type": "ADD_ITEM", "itemId": "bev-g04", "itemName": "Barolo · Glass", "quantity": 1 }
  ]
}
```

### `POST /api/recommend`
Return an AI wine pairing for the current cart.

**Request**
```json
{
  "cartItems": [{ "id": "ent-001", "name": "Bistecca alla Fiorentina", "price": 42, "quantity": 1 }]
}
```

**Response**
```json
{
  "item": { "id": "bev-g04", "name": "Barolo · Glass", "price": 18, "imageUrl": "..." },
  "reason": "A bold Barolo's firm tannins cut through the richness of red meat beautifully."
}
```

### `GET /api/menu`
Returns the full menu array including all categories, descriptions, Unsplash image URLs, and drink variants.

### `GET /health`
Returns `{ "status": "ok" }` — useful for confirming the backend is running.
