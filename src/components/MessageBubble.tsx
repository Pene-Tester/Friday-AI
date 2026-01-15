/**
 * MessageBubble Component
 * 
 * WHY: Reusable component for displaying chat messages.
 * Differentiates between user and AI messages with distinct styling.
 * Designed to feel warm and caring (soft colors, rounded corners).
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.aiContainer,
      ]}
    >
      <Text
        style={[
          styles.text,
          isUser ? styles.userText : styles.aiText,
        ]}
      >
        {message.content}
      </Text>
      {/* WHY: Subtle timestamp for context (can be made toggleable later) */}
      <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  );
};

/**
 * Format timestamp for display
 * WHY: Human-readable time format
 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  
  return date.toLocaleDateString();
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
    marginVertical: 4,
    marginHorizontal: 16,
  },
  userContainer: {
    alignSelf: 'flex-end',
    backgroundColor: '#E3F2FD', // WHY: Soft blue - calming, friendly
    borderBottomRightRadius: 4, // WHY: Tail effect for visual distinction
  },
  aiContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5F5F5', // WHY: Soft gray - neutral, warm
    borderBottomLeftRadius: 4, // WHY: Tail effect pointing left
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#1976D2', // WHY: Deeper blue for readability
  },
  aiText: {
    color: '#424242', // WHY: Dark gray - easy to read, not harsh
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.6,
  },
  userTimestamp: {
    textAlign: 'right',
  },
  aiTimestamp: {
    textAlign: 'left',
  },
});

