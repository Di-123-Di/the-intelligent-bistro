import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import { useMenu } from "../context/MenuContext";
import ChatBubble from "../components/ChatBubble";
import { API_BASE_URL } from "../config/api";

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
};

const SUGGESTIONS = [
  "What do you recommend?",
  "I want something spicy",
  "Add a Bistecca and a Barolo",
  "What pasta dishes do you have?",
  "Clear my cart",
];

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Welcome to The Intelligent Bistro! 🍽️\n\nI'm your AI dining assistant. I can help you explore our menu and build your perfect order — just chat with me naturally!\n\nTry saying something like \"Add a Lasagne and a glass of Chianti\" or \"What do you recommend tonight?\"",
  actions: [],
};

export default function ChatScreen() {
  const { cart, applyAIActions } = useCart();
  const { menuItems } = useMenu();
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);
  const conversationHistoryRef = useRef([]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      const userText = text || input.trim();
      if (!userText || loading) return;

      setInput("");

      const userMessage = {
        id: Date.now().toString(),
        role: "user",
        content: userText,
        actions: [],
      };

      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);
      scrollToBottom();

      const cartItems = cart.items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      }));

      try {
        const res = await fetch(`${API_BASE_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userText,
            cartItems,
            conversationHistory: conversationHistoryRef.current,
          }),
        });

        const data = await res.json();

        conversationHistoryRef.current = [
          ...conversationHistoryRef.current,
          { role: "user", content: `Current cart: ${JSON.stringify(cartItems)}\n\nCustomer: ${userText}` },
          { role: "assistant", content: JSON.stringify({ message: data.message, actions: data.actions }) },
        ];

        // Keep conversation history bounded
        if (conversationHistoryRef.current.length > 20) {
          conversationHistoryRef.current = conversationHistoryRef.current.slice(-20);
        }

        const autoActions = (data.actions || []).filter((a) => a.type !== "SUGGEST_ITEM");
        if (autoActions.length > 0) {
          applyAIActions(autoActions, menuItems);
        }

        const aiMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message || "I'm here to help!",
          actions: data.actions || [],
        };

        setMessages((prev) => [...prev, aiMessage]);
      } catch (err) {
        const errorMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please check that the server is running and try again.",
          actions: [],
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setLoading(false);
        scrollToBottom();
      }
    },
    [input, loading, cart.items, menuItems, applyAIActions, scrollToBottom]
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToBottom}
        ListFooterComponent={
          loading ? (
            <View style={styles.typingIndicator}>
              <View style={styles.typingAvatar}>
                <Text>🍽</Text>
              </View>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={COLORS.gold} />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            </View>
          ) : null
        }
      />

      <View style={styles.suggestions}>
        <FlatList
          horizontal
          data={SUGGESTIONS}
          keyExtractor={(s) => s}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.suggestion}
              onPress={() => sendMessage(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestionsContent}
        />
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask about the menu or place an order..."
          placeholderTextColor={COLORS.muted}
          multiline
          maxLength={500}
          onSubmitEditing={() => sendMessage()}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={[styles.sendButton, (!input.trim() || loading) && styles.sendButtonDisabled]}
          onPress={() => sendMessage()}
          disabled={!input.trim() || loading}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-up" size={20} color={input.trim() ? "#0a0a0a" : COLORS.muted} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  messageList: {
    paddingTop: 12,
    paddingBottom: 12,
  },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 6,
    gap: 8,
  },
  typingAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(212,168,83,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.3)",
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1e1e1e",
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typingText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  suggestions: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  suggestionsContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  suggestion: {
    backgroundColor: "rgba(212,168,83,0.1)",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.25)",
  },
  suggestionText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: "500",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === "ios" ? 24 : 12,
    paddingTop: 10,
    gap: 8,
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: "#1e1e1e",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.gold,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#2a2a2a",
  },
});
