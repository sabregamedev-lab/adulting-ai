# Adulting AI — App Design Document

## Overview

An AI-powered assistant for Gen Z and young adults navigating real-life adulting challenges. The app provides clear, step-by-step guidance on topics like parking tickets, moving out, understanding leases, filing taxes, and more. Answers are personalized based on the user's age, state, and income level. The tone is friendly, approachable, and jargon-free.

---

## Screen List

### 1. Onboarding Screen
- Welcome splash with app tagline: "Adulting made easy."
- Three-step onboarding carousel:
  1. "Ask anything about adulting" — illustration of common questions
  2. "Get personalized answers" — shows profile customization
  3. "Step-by-step, no jargon" — shows a sample answer
- "Get Started" button at the bottom

### 2. Profile Setup Screen
- Collects personalization data (stored locally via AsyncStorage):
  - **Age** (number picker / text input)
  - **State** (dropdown picker of US states)
  - **Income range** (segmented selector: "Under $25k", "$25k–$50k", "$50k–$75k", "$75k+")
- "Save & Continue" button
- Skip option (can fill in later from Settings)

### 3. Home Screen (Tab 1: "Home")
- Greeting header: "Hey there 👋" with personalized subtitle
- **Search bar** at top: "What do you need help with?"
- **Quick Questions** horizontal scroll: pre-written common questions as tappable chips
  - "I got a parking ticket"
  - "How do I move out?"
  - "Is this lease bad?"
  - "How do I file taxes?"
  - "I need to see a doctor"
  - "How do I build credit?"
- **Topic Categories** grid (2 columns):
  - 🏠 Housing — Moving, leases, roommates
  - 💰 Money — Taxes, budgeting, credit
  - 🚗 Driving — Tickets, insurance, registration
  - 🏥 Health — Insurance, doctors, prescriptions
  - 📋 Legal — Contracts, rights, small claims
  - 💼 Career — Resumes, interviews, negotiation
  - 🍳 Life Skills — Cooking, laundry, cleaning
  - 📱 Tech — Privacy, subscriptions, scams

### 4. Chat Screen (Tab 2: "Ask")
- Full-screen AI chat interface
- Message input bar at bottom with send button
- AI responses rendered as formatted cards with step-by-step guidance
- Context banner at top showing user's profile (age, state, income) for transparency
- Typing indicator while AI is generating response

### 5. History Screen (Tab 3: "History")
- List of past conversations/questions
- Each item shows: question text, date, topic category
- Tap to revisit the full answer
- Stored locally in AsyncStorage

### 6. Profile/Settings Screen (Tab 4: "Profile")
- Edit profile info (age, state, income)
- App preferences:
  - Dark/Light mode toggle
- About section with app version
- Clear history option

---

## Primary Content and Functionality

### Home Screen
- **Search bar**: Tapping opens the Chat screen with the query pre-filled
- **Quick Questions**: Tappable chips that navigate to Chat with the question
- **Topic Categories**: Tapping a category opens Chat with a category-specific prompt

### Chat Screen
- Real-time AI conversation using server-side LLM (invokeLLM)
- System prompt includes user's age, state, and income for personalized answers
- AI responds with clear, step-by-step guidance in plain language
- Messages stored locally for history

### History Screen
- FlatList of past conversations
- Each entry: question preview, timestamp, category icon
- Tap to view full conversation

### Profile Screen
- Edit personalization data
- Changes immediately affect future AI responses
- Local storage via AsyncStorage

---

## Key User Flows

### Flow 1: First Launch
1. User opens app → Onboarding carousel
2. Swipes through 3 slides → Taps "Get Started"
3. Profile Setup screen → Enters age, state, income
4. Taps "Save & Continue" → Home screen

### Flow 2: Ask a Question (Quick)
1. Home screen → Taps a Quick Question chip (e.g., "I got a parking ticket")
2. Navigates to Chat screen with question pre-filled
3. AI responds with personalized step-by-step answer
4. Conversation saved to History

### Flow 3: Ask a Custom Question
1. Home screen → Taps search bar or Chat tab
2. Types custom question
3. AI responds with personalized guidance
4. Can ask follow-up questions in same conversation

### Flow 4: Browse by Topic
1. Home screen → Taps a Topic Category (e.g., "Housing")
2. Navigates to Chat with category context
3. AI provides relevant guidance for that category

### Flow 5: Review Past Answers
1. History tab → Scrolls through past questions
2. Taps a question → Full conversation view
3. Can continue the conversation

---

## Color Choices

The brand identity targets Gen Z with a modern, calming, trustworthy feel.

| Token | Light Mode | Dark Mode | Purpose |
|-------|-----------|-----------|---------|
| `primary` | `#6C5CE7` | `#A29BFE` | Purple accent — modern, approachable, Gen Z-friendly |
| `background` | `#FAFAFA` | `#121212` | Clean off-white / true dark |
| `surface` | `#FFFFFF` | `#1E1E2E` | Cards and elevated surfaces |
| `foreground` | `#1A1A2E` | `#E8E8F0` | Primary text |
| `muted` | `#6B7280` | `#9CA3AF` | Secondary/helper text |
| `border` | `#E5E7EB` | `#2D2D3F` | Subtle borders |
| `success` | `#10B981` | `#34D399` | Success states |
| `warning` | `#F59E0B` | `#FBBF24` | Warning states |
| `error` | `#EF4444` | `#F87171` | Error states |

---

## Navigation Structure

4-tab bottom navigation:
1. **Home** (house icon) — Browse topics and quick questions
2. **Ask** (chat bubble icon) — AI chat interface
3. **History** (clock icon) — Past conversations
4. **Profile** (person icon) — Settings and profile

---

## Data Architecture

### Local Storage (AsyncStorage)
- `@profile`: { age, state, income, onboardingComplete }
- `@conversations`: Array of { id, title, messages[], createdAt, category }
- `@settings`: { theme }

### Server-Side (tRPC + LLM)
- `ai.chat` public procedure: Accepts messages array + user profile context, returns AI response
- No user auth required — all data is local, AI is public

---

## Design Principles
1. **Mobile-first, one-handed use** — All key actions reachable with thumb
2. **No jargon** — Plain language everywhere
3. **Personalized** — Every answer considers age, state, income
4. **Fast** — Instant navigation, streaming-feel responses
5. **Trustworthy** — Clean, professional, calming purple palette
