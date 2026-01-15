/**
 * Memory Manager Service
 * 
 * WHY: Centralizes all memory operations using AsyncStorage for persistent storage.
 * This service handles:
 * - Storing memories with importance scores
 * - Retrieving relevant memories for context
 * - Managing memory lifecycle (what to remember/forget)
 * - Privacy-first approach (all data stays local)
 * 
 * Architecture: Uses AsyncStorage for key-value storage with structured memory entries.
 * AsyncStorage works with Expo Go (no native code required).
 * Can be swapped to MMKV or SQLite later if needed (requires development build).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MemoryEntry } from '../types';

class MemoryManager {
  private readonly MEMORY_KEY_PREFIX = 'memory:';
  private readonly MEMORY_INDEX_KEY = 'memory_index';
  private readonly USER_PROFILE_KEY = 'user_profile';
  private readonly STORAGE_KEY = '@baymax_memories';

  constructor() {
    // WHY: AsyncStorage works with Expo Go (no native modules required)
    // It's perfect for local-first, privacy-focused apps
    // Note: For production, consider MMKV (requires development build) for better performance
  }

  /**
   * Save a memory entry
   * WHY: Stores important information the AI should remember
   */
  async saveMemory(memory: Omit<MemoryEntry, 'id' | 'timestamp'>): Promise<string> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const entry: MemoryEntry = {
      ...memory,
      id,
      timestamp: Date.now(),
    };

    // Store the memory entry
    await AsyncStorage.setItem(`${this.MEMORY_KEY_PREFIX}${id}`, JSON.stringify(entry));

    // Update index for quick retrieval
    const index = await this.getMemoryIndex();
    index.push(id);
    await AsyncStorage.setItem(this.MEMORY_INDEX_KEY, JSON.stringify(index));

    return id;
  }

  /**
   * Get all memories, optionally filtered by type or importance
   * WHY: Retrieves context for AI conversations
   */
  async getMemories(options?: {
    type?: MemoryEntry['type'];
    minImportance?: number;
    limit?: number;
  }): Promise<MemoryEntry[]> {
    const index = await this.getMemoryIndex();
    const memories: MemoryEntry[] = [];

    for (const id of index) {
      const memoryData = await AsyncStorage.getItem(`${this.MEMORY_KEY_PREFIX}${id}`);
      if (!memoryData) continue;

      try {
        const memory: MemoryEntry = JSON.parse(memoryData);

        // Apply filters
        if (options?.type && memory.type !== options.type) continue;
        if (options?.minImportance && memory.importance < options.minImportance) continue;

        memories.push(memory);
      } catch (error) {
        console.error(`Error parsing memory ${id}:`, error);
      }
    }

    // Sort by importance and timestamp (most important/recent first)
    memories.sort((a, b) => {
      const importanceDiff = b.importance - a.importance;
      if (importanceDiff !== 0) return importanceDiff;
      return b.timestamp - a.timestamp;
    });

    // Apply limit
    if (options?.limit) {
      return memories.slice(0, options.limit);
    }

    return memories;
  }

  /**
   * Delete a memory by ID
   * WHY: Allows forgetting information when needed (privacy/accuracy)
   */
  async deleteMemory(id: string): Promise<boolean> {
    const key = `${this.MEMORY_KEY_PREFIX}${id}`;
    const existing = await AsyncStorage.getItem(key);
    if (!existing) return false;

    await AsyncStorage.removeItem(key);

    // Update index
    const index = await this.getMemoryIndex();
    const newIndex = index.filter(memId => memId !== id);
    await AsyncStorage.setItem(this.MEMORY_INDEX_KEY, JSON.stringify(newIndex));

    return true;
  }

  /**
   * Get user profile information
   * WHY: Stores basic user info (name, partner name) for personalization
   */
  async getUserProfile(): Promise<{ name?: string; partnerName?: string } | null> {
    const profileData = await AsyncStorage.getItem(this.USER_PROFILE_KEY);
    if (!profileData) return null;

    try {
      return JSON.parse(profileData);
    } catch {
      return null;
    }
  }

  /**
   * Save user profile information
   * WHY: Allows personalization without storing sensitive data
   */
  async saveUserProfile(profile: { name?: string; partnerName?: string }): Promise<void> {
    await AsyncStorage.setItem(this.USER_PROFILE_KEY, JSON.stringify(profile));
  }

  /**
   * Clear all memories (for privacy/testing)
   * WHY: Privacy-first approach - user should be able to reset everything
   */
  async clearAllMemories(): Promise<void> {
    const index = await this.getMemoryIndex();
    for (const id of index) {
      await AsyncStorage.removeItem(`${this.MEMORY_KEY_PREFIX}${id}`);
    }
    await AsyncStorage.removeItem(this.MEMORY_INDEX_KEY);
  }

  /**
   * Get memory index (internal helper)
   * WHY: Maintains a list of all memory IDs for efficient retrieval
   */
  private async getMemoryIndex(): Promise<string[]> {
    const indexData = await AsyncStorage.getItem(this.MEMORY_INDEX_KEY);
    if (!indexData) return [];

    try {
      return JSON.parse(indexData);
    } catch {
      return [];
    }
  }
}

// WHY: Singleton pattern ensures one memory manager instance across the app
export const memoryManager = new MemoryManager();

