/**
 * Chat Screen
 * 
 * WHY: Main interface for the AI companion.
 * Handles:
 * - Message input and display
 * - Conversation history
 * - AI service integration
 * - Memory management
 * 
 * Design: Minimalist, emotion-first UX with soft colors and smooth interactions.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Message } from '../types';
import { MessageBubble } from '../components/MessageBubble';
import { aiService } from '../services/AIService';
import { memoryManager } from '../services/MemoryManager';

export const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // WHY: Load conversation history on mount (can be enhanced with persistence)
  useEffect(() => {
    // Load initial greeting from AI
    const greeting: Message = {
      id: 'greeting',
      role: 'assistant',
      content: "Hello! I'm Baymax, your caring companion. How can I help you today? 😊",
      timestamp: Date.now(),
    };
    setMessages([greeting]);
  }, []);

  /**
   * Handle sending a message
   * WHY: Core chat functionality - sends user message and gets AI response
   */
  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: Date.now(),
    };

    // WHY: Optimistic UI update - show user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      // WHY: Get AI response with conversation context
      const result = await aiService.sendMessage(userMessage.content, messages);

      const aiMessage: Message = {
        id: `msg_${Date.now()}_ai`,
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMessage]);

      // WHY: Save important conversations to memory
      if (result.shouldRemember) {
        await memoryManager.saveMemory({
          type: 'fact',
          content: `User said: "${userMessage.content}"`,
          importance: 6, // Moderate importance - can be adjusted based on content analysis
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // WHY: Show error message to user
      const errorMessage: Message = {
        id: `msg_${Date.now()}_error`,
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Could you try again?",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // WHY: Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* WHY: Chat message list */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.messagesContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Start a conversation...</Text>
          </View>
        }
      />

      {/* WHY: Input area - fixed at bottom */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          placeholderTextColor="#999"
          multiline
          maxLength={500}
          editable={!isLoading}
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Text style={styles.sendButtonText}>Send</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // WHY: Clean white background
  },
  messagesContainer: {
    paddingVertical: 16,
    paddingBottom: 80, // WHY: Space for input area
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FAFAFA', // WHY: Subtle background for input area
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: '#64B5F6', // WHY: Soft blue - friendly, approachable
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 70,
  },
  sendButtonDisabled: {
    backgroundColor: '#BDBDBD',
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

