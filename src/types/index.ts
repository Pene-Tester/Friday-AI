/**
 * Core type definitions for the Baymax Companion app
 * 
 * WHY: Centralized types ensure consistency across the app
 * and provide better TypeScript intellisense and error checking
 */

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface MemoryEntry {
  id: string;
  type: 'fact' | 'preference' | 'event' | 'emotion';
  content: string;
  importance: number; // 1-10 scale for memory retention
  timestamp: number;
  tags?: string[];
}

export interface ChatContext {
  messages: Message[];
  userProfile?: {
    name?: string;
    partnerName?: string;
  };
}

export interface AIServiceConfig {
  apiUrl: string;
  apiKey?: string;
  model?: string;
}

