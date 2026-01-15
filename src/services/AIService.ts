/**
 * AI Service
 * 
 * WHY: Centralizes all AI/LLM interactions. This service:
 * - Sends messages to the backend API
 * - Injects personality (system prompt) and memory context
 * - Handles API errors gracefully
 * - Maintains conversation context
 * 
 * Architecture: Stateless service that takes messages and returns AI responses.
 * The backend handles the actual LLM API calls (OpenAI, Anthropic, etc.)
 */

import { Message, ChatContext, AIServiceConfig, MemoryEntry } from '../types';
import { SYSTEM_PROMPT } from '../constants/systemPrompt';
import { memoryManager } from './MemoryManager';

class AIService {
  private config: AIServiceConfig;

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  /**
   * Send a message to the AI and get a response
   * WHY: Main interface for chat interactions
   */
  async sendMessage(
    userMessage: string,
    conversationHistory: Message[]
  ): Promise<{ response: string; shouldRemember?: boolean }> {
    try {
      // WHY: Build context from memories and conversation history
      const context = await this.buildContext(conversationHistory);

      // WHY: Format messages for the API (system prompt + history + new message)
      const messages = this.formatMessagesForAPI(userMessage, conversationHistory, context);

      // WHY: Call backend API
      const response = await this.callAPI(messages);

      return {
        response: response.content,
        shouldRemember: this.shouldRememberMessage(userMessage, response.content),
      };
    } catch (error: any) {
      console.error('AI Service Error:', error);
      // WHY: Graceful error handling - don't break the UX
      // Provide helpful message based on error type
      let errorMessage = "I'm having trouble connecting right now. ";
      
      if (error.message?.includes('Network request failed') || error.message?.includes('Failed to fetch')) {
        errorMessage += "It looks like the backend API isn't available. ";
        errorMessage += "For development, I'll use mock responses. ";
        errorMessage += "To connect to a real AI, set up your backend API and configure EXPO_PUBLIC_API_URL. 😊";
      } else {
        errorMessage += "Could you try again? 😊";
      }
      
      return {
        response: errorMessage,
      };
    }
  }

  /**
   * Build context from memories and user profile
   * WHY: Injects relevant memories into the conversation for continuity
   */
  private async buildContext(conversationHistory: Message[]): Promise<{
    memories: MemoryEntry[];
    userProfile: { name?: string; partnerName?: string } | null;
  }> {
    // WHY: Get recent and important memories (limit to avoid token overflow)
    const memories = await memoryManager.getMemories({
      minImportance: 5, // Only include moderately important+ memories
      limit: 10, // Keep context manageable
    });

    const userProfile = await memoryManager.getUserProfile();

    return { memories, userProfile };
  }

  /**
   * Format messages for API consumption
   * WHY: Structures the prompt with system instructions, memories, and conversation
   */
  private formatMessagesForAPI(
    userMessage: string,
    conversationHistory: Message[],
    context: { memories: MemoryEntry[]; userProfile: { name?: string; partnerName?: string } | null }
  ): Array<{ role: string; content: string }> {
    const messages: Array<{ role: string; content: string }> = [];

    // WHY: System prompt defines personality and behavior
    let systemContent = SYSTEM_PROMPT;

    // WHY: Inject user profile if available for personalization
    if (context.userProfile) {
      if (context.userProfile.name) {
        systemContent += `\n\nUSER_NAME: ${context.userProfile.name}`;
      }
      if (context.userProfile.partnerName) {
        systemContent += `\n\nPARTNER_NAME: ${context.userProfile.partnerName}`;
      }
    }

    // WHY: Inject relevant memories for context
    if (context.memories.length > 0) {
      systemContent += '\n\nRELEVANT MEMORIES:\n';
      context.memories.forEach(memory => {
        systemContent += `- [${memory.type}] ${memory.content} (importance: ${memory.importance})\n`;
      });
    }

    messages.push({ role: 'system', content: systemContent });

    // WHY: Include recent conversation history (last 10 messages to keep context manageable)
    const recentHistory = conversationHistory.slice(-10);
    recentHistory.forEach(msg => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    });

    // WHY: Add the new user message
    messages.push({ role: 'user', content: userMessage });

    return messages;
  }

  /**
   * Call the backend API
   * WHY: Abstracts API communication - can swap providers easily
   */
  private async callAPI(messages: Array<{ role: string; content: string }>): Promise<{ content: string }> {
    // WHY: Check if we should use mock mode (when backend isn't available)
    const useMockMode = this.config.apiUrl.includes('localhost') || !this.config.apiUrl;
    
    if (useMockMode) {
      // WHY: Provide mock responses for development/testing when backend isn't set up
      return this.getMockResponse(messages);
    }

    try {
      const response = await fetch(`${this.config.apiUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { Authorization: `Bearer ${this.config.apiKey}` }),
        },
        body: JSON.stringify({
          messages,
          model: this.config.model || 'gpt-4',
          temperature: 0.7, // WHY: Balanced creativity and consistency
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return { content: data.message || data.content || data.response };
    } catch (error: any) {
      // WHY: If network fails and we're trying localhost, fall back to mock mode
      if (error.message?.includes('Network request failed') || error.message?.includes('Failed to fetch')) {
        console.warn('Backend API not available, using mock responses. Set EXPO_PUBLIC_API_URL to your backend URL.');
        return this.getMockResponse(messages);
      }
      throw error;
    }
  }

  /**
   * Get mock AI response for development
   * WHY: Allows testing the app without a backend API
   */
  private getMockResponse(messages: Array<{ role: string; content: string }>): { content: string } {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';
    const lowerMessage = lastUserMessage.toLowerCase();

    // WHY: Simple pattern matching for common greetings and questions
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return { content: "Hello! I'm Baymax, your caring companion. How are you doing today? 😊" };
    }
    if (lowerMessage.includes('how are you')) {
      return { content: "I'm doing well, thank you for asking! I'm here to support you. How can I help you today? 💙" };
    }
    if (lowerMessage.includes('name')) {
      return { content: "I'm Baymax! I'm designed to be your caring, supportive companion. What would you like to talk about? 🤗" };
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return { content: "I'm here to listen, support, and learn about you over time. You can tell me about your day, share your thoughts, or ask me anything. I'll remember what's important to you! 😊" };
    }
    if (lowerMessage.includes('thank')) {
      return { content: "You're very welcome! I'm always here for you. Is there anything else you'd like to talk about? 💙" };
    }

    // WHY: Default empathetic response that encourages conversation
    return {
      content: "I hear you. That's important, and I'm here to listen. Could you tell me more about that? I want to understand and support you. 😊"
    };
  }

  /**
   * Determine if a conversation should be remembered
   * WHY: Not all conversations need to be stored - avoid clutter
   */
  private shouldRememberMessage(userMessage: string, aiResponse: string): boolean {
    // WHY: Simple heuristic - can be enhanced with AI classification later
    const importantKeywords = [
      'remember', 'important', 'favorite', 'love', 'hate', 'prefer',
      'birthday', 'anniversary', 'name is', 'i am', 'my partner',
    ];

    const lowerMessage = userMessage.toLowerCase();
    return importantKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  /**
   * Update configuration (useful for runtime changes)
   * WHY: Allows flexibility without restarting the app
   */
  updateConfig(config: Partial<AIServiceConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// WHY: Export singleton instance - initialize with config from environment
export const aiService = new AIService({
  apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',
  apiKey: process.env.EXPO_PUBLIC_API_KEY,
  model: 'gpt-4',
});

