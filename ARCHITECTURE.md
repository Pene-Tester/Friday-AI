# Architecture Overview

## Design Philosophy

This app follows a **privacy-first, emotion-first** architecture designed to be:
- **Simple**: No over-engineering, easy to understand and extend
- **Secure**: Local storage, no data leaves device unnecessarily
- **Caring**: UX designed to feel warm and supportive
- **Extensible**: Clean separation of concerns for easy feature additions

## Architecture Layers

### 1. Presentation Layer (`src/components/`, `src/screens/`)
- **Purpose**: UI components and screens
- **Components**: 
  - `MessageBubble`: Displays individual messages
  - `ChatScreen`: Main chat interface
- **Why**: Separates UI from business logic, makes components reusable

### 2. Service Layer (`src/services/`)
- **Purpose**: Business logic and external integrations
- **Services**:
  - `AIService`: Handles LLM API calls, prompt construction
  - `MemoryManager`: Manages local storage and memory operations
- **Why**: Centralizes logic, makes testing easier, allows swapping implementations

### 3. Data Layer (`src/services/MemoryManager.ts`)
- **Purpose**: Persistent storage
- **Technology**: MMKV (fast, local key-value storage)
- **Why**: 
  - Privacy-first (all data stays on device)
  - Fast performance
  - Can be swapped to SQLite if needed for complex queries

### 4. Type System (`src/types/`)
- **Purpose**: TypeScript definitions
- **Why**: Type safety, better IDE support, self-documenting code

### 5. Constants (`src/constants/`)
- **Purpose**: App-wide constants (system prompts, config)
- **Why**: Single source of truth, easy to modify behavior

## Data Flow

```
User Input → ChatScreen → AIService → Backend API → LLM
                ↓                           ↓
         MemoryManager ← Extract Memories ← Response
```

1. User types message in `ChatScreen`
2. `ChatScreen` calls `AIService.sendMessage()`
3. `AIService`:
   - Fetches relevant memories from `MemoryManager`
   - Builds prompt with system prompt + memories + conversation history
   - Sends to backend API
4. Backend forwards to LLM (OpenAI, Anthropic, etc.)
5. Response flows back through the chain
6. Important conversations are saved to `MemoryManager`

## Memory System

### Memory Types
- **fact**: General information about user/partner
- **preference**: Likes, dislikes, preferences
- **event**: Important events, dates, occasions
- **emotion**: Emotional states, feelings

### Memory Importance
- Scale: 1-10
- Higher importance = more likely to be included in context
- Can be used for memory retention/forgetting logic

### Storage Structure
```
memory:mem_1234567890_abc → {
  id: "mem_1234567890_abc",
  type: "fact",
  content: "User loves coffee",
  importance: 7,
  timestamp: 1234567890,
  tags: ["food", "preferences"]
}
```

## AI Personality System

The system prompt (`src/constants/systemPrompt.ts`) defines:
- Core personality traits (caring, supportive, safe)
- Communication style (warm, conversational)
- Memory behavior (what to remember, how to reference)
- Boundaries (privacy, professional help)

This prompt is injected into every API call to maintain consistency.

## Extensibility Points

### Easy to Add:
1. **New Memory Types**: Add to `MEMORY_TYPES` constant
2. **New UI Screens**: Add to `src/screens/`, integrate with navigation
3. **Different LLM Providers**: Modify `AIService.callAPI()`
4. **Encryption**: Add encryption key to MMKV initialization
5. **Offline LLM**: Swap `AIService` implementation for local model

### Future Enhancements:
- React Navigation for multi-screen app
- Redux/Zustand for global state
- Voice input/output
- Image support
- Conversation export
- Memory management UI

## Security Considerations

1. **API Keys**: Never hardcode, use environment variables
2. **Local Storage**: All data stays on device (privacy-first)
3. **Encryption**: Can be added to MMKV for sensitive memories
4. **Backend**: Should validate and sanitize all inputs

## Performance Considerations

1. **Memory Limits**: Only loads top 10 memories by importance
2. **Message History**: Only sends last 10 messages to API (token management)
3. **MMKV**: Fast synchronous storage (no async overhead)
4. **Optimistic UI**: User messages appear immediately

## Testing Strategy (Future)

- Unit tests for `MemoryManager` and `AIService`
- Component tests for `MessageBubble` and `ChatScreen`
- Integration tests for full conversation flow
- E2E tests for critical user paths

