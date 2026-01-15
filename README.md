# Baymax Companion App

An AI companion mobile app inspired by Baymax and FRIDAY, designed as a caring, emotionally supportive personal assistant.

## Architecture Overview

### Core Principles
- **Privacy-First**: All data stored locally using AsyncStorage
- **Emotion-First UX**: Warm, caring interface with soft colors
- **Memory System**: Intelligent memory management for personalization
- **Extensible**: Clean architecture for easy feature additions
- **Development-Friendly**: Mock AI responses when backend isn't available

### Project Structure
```
Baymax_App/
├── src/
│   ├── components/       # Reusable UI components
│   │   └── MessageBubble.tsx
│   ├── screens/          # Screen components
│   │   └── ChatScreen.tsx
│   ├── services/         # Business logic
│   │   ├── AIService.ts  # AI/LLM interactions
│   │   └── MemoryManager.ts  # Local storage & memory
│   ├── types/            # TypeScript definitions
│   │   └── index.ts
│   └── constants/        # App constants
│       └── systemPrompt.ts
├── App.tsx               # Entry point
├── package.json
├── tsconfig.json
└── app.json
```

### Key Components

1. **MemoryManager**: Handles local storage using AsyncStorage
   - Stores memories with importance scores
   - Retrieves relevant context for conversations
   - Privacy-focused (all data local)
   - Works with Expo Go (no native modules required)

2. **AIService**: Manages AI interactions
   - Injects system prompt (personality)
   - Adds memory context to conversations
   - Handles API communication
   - Falls back to mock responses when backend isn't available (development mode)

3. **ChatScreen**: Main UI
   - Message input and display
   - Conversation history
   - Loading states

4. **MessageBubble**: Message display component
   - Differentiates user vs AI messages
   - Soft, caring design

## Setup

1. Install dependencies:
```bash
npm install
```

2. (Optional) Configure backend API:
   
   The app works in **mock mode** by default (no backend needed for testing). To use a real AI backend:
   
   Create a `.env` file:
   ```
   EXPO_PUBLIC_API_URL=http://your-backend-url/api
   EXPO_PUBLIC_API_KEY=your_api_key_here
   ```
   
   See `backend-example.js` for a reference implementation.

3. Start the app:
```bash
npm start
```

**Note:** Without a backend configured, the app will use mock AI responses. This is perfect for testing the UI and memory system!

## Backend Setup (Optional)

The app includes **mock AI responses** for development, so you can test without a backend. To use a real AI:

### Option 1: Use the Example Backend

1. Install backend dependencies:
```bash
cd backend
npm install express cors dotenv
```

2. Set your OpenAI API key in `.env`:
```
OPENAI_API_KEY=your_openai_key_here
PORT=3000
```

3. Start the backend:
```bash
node backend-example.js
```

4. Update your app's `.env`:
```
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

**Note:** For Android emulator, use `http://10.0.2.2:3000/api` instead of `localhost`.

### Option 2: Build Your Own Backend

The app expects a backend API at the configured URL with a `/chat` endpoint:

**POST /api/chat**
```json
{
  "messages": [
    { "role": "system", "content": "..." },
    { "role": "user", "content": "..." }
  ],
  "model": "gpt-4",
  "temperature": 0.7
}
```

**Response:**
```json
{
  "message": "AI response text"
}
```

## Future Enhancements

- [ ] Navigation system (React Navigation)
- [ ] Settings screen
- [ ] Memory management UI
- [ ] Offline LLM support
- [ ] Encryption for sensitive memories
- [ ] Conversation persistence
- [ ] Voice input/output
- [ ] Custom themes

## Design Philosophy

- **Minimalist**: Clean, uncluttered interface
- **Caring**: Soft colors, warm interactions
- **Privacy**: Local-first, user-controlled data
- **Extensible**: Easy to add features without refactoring

