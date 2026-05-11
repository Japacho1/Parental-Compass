import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { offlineFAQs } from "@/data/weeklyData";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTED = [
  "What are signs of labor?",
  "How often should I feed my newborn?",
  "What vitamins should I take during pregnancy?",
  "When does my baby need the first vaccine?",
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { user } = useApp();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello${user?.name ? `, ${user.name}` : ""}! I'm MotherKeya AI, your pregnancy and baby care assistant. Ask me anything about pregnancy, newborn care, vaccinations, or child development. I'm here to support you on this wonderful journey!`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;
  // Tab bar is position:absolute (84px on web, ~49px native) — input must clear it
  const inputBottomPad = Platform.OS === "web" ? 96 : insets.bottom + 62;

  const checkOfflineFAQ = (question: string): string | null => {
    const q = question.toLowerCase();
    for (const faq of offlineFAQs) {
      if (
        faq.question.toLowerCase().split(" ").some((word) => word.length > 4 && q.includes(word))
      ) {
        return faq.answer;
      }
    }
    return null;
  };

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInput("");

    const userMsg: Message = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [userMsg, ...prev]);
    setIsLoading(true);

    const baseUrl = `https://${process.env.EXPO_PUBLIC_DOMAIN}`;

    try {
      let convoId = conversationId;
      if (!convoId) {
        const convoRes = await fetch(`${baseUrl}/api/gemini/conversations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: content.slice(0, 60) }),
        });
        if (!convoRes.ok) throw new Error("Failed to create conversation");
        const convo = await convoRes.json();
        convoId = convo.id;
        setConversationId(convoId);
      }

      const assistantId = Date.now().toString() + "ai";
      setMessages((prev) => [
        { id: assistantId, role: "assistant", content: "", timestamp: new Date() },
        ...prev,
      ]);

      const res = await fetch(`${baseUrl}/api/gemini/conversations/${convoId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                accumulated += data.content;
                const acc = accumulated;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m))
                );
              }
            } catch {}
          }
        }
      }
    } catch {
      const offlineAnswer = checkOfflineFAQ(content);
      const fallback = offlineAnswer
        ? offlineAnswer
        : "I'm unable to connect right now. Please check your internet connection. In an emergency, contact your healthcare provider immediately.";

      const errId = Date.now().toString() + "err";
      setMessages((prev) => [
        { id: errId, role: "assistant", content: fallback, timestamp: new Date() },
        ...prev,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAssistant]}>
        {!isUser && (
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Ionicons name="sparkles" size={16} color={colors.primary} />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isUser
              ? [styles.userBubble, { backgroundColor: colors.primary }]
              : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.border }],
          ]}
        >
          {item.content === "" && !isUser ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={[styles.bubbleText, { color: isUser ? colors.primaryForeground : colors.foreground }]}>
              {item.content}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <LinearGradient
        colors={[colors.secondary, colors.background]}
        style={[styles.header, { paddingTop: topInset + 16 }]}
      >
        <View style={styles.headerContent}>
          <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="sparkles" size={22} color={colors.primaryForeground} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>MotherKeya AI</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>Your pregnancy & baby assistant</Text>
          </View>
          <TouchableOpacity
            style={styles.newChat}
            onPress={() => {
              setMessages([{
                id: "welcome",
                role: "assistant",
                content: "Hello again! Starting a new conversation. How can I help you today?",
                timestamp: new Date(),
              }]);
              setConversationId(null);
            }}
          >
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <FlatList
        ref={flatListRef}
        data={messages}
        inverted
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={[styles.msgList, { paddingBottom: 12 }]}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          messages.length === 1 ? (
            <View style={styles.suggestions}>
              <Text style={[styles.suggestTitle, { color: colors.mutedForeground }]}>Try asking:</Text>
              <View style={styles.suggestGrid}>
                {SUGGESTED.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.suggestChip, { backgroundColor: colors.secondary, borderColor: colors.border }]}
                    onPress={() => sendMessage(s)}
                  >
                    <Text style={[styles.suggestText, { color: colors.foreground }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null
        }
      />

      <View style={[styles.inputArea, { paddingBottom: inputBottomPad, borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <View style={[styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            style={[styles.textInput, { color: colors.foreground }]}
            placeholder="Ask about pregnancy or baby care..."
            placeholderTextColor={colors.mutedForeground}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: input.trim() && !isLoading ? colors.primary : colors.muted }]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Ionicons name="send" size={18} color={colors.primaryForeground} />
            )}
          </TouchableOpacity>
        </View>
        <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
          For medical emergencies, always consult your healthcare provider.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerContent: { flexDirection: "row", alignItems: "center", gap: 14 },
  aiAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  newChat: { marginLeft: "auto" },
  msgList: { paddingHorizontal: 16, gap: 12 },
  msgRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginVertical: 4 },
  msgRowUser: { justifyContent: "flex-end" },
  msgRowAssistant: { justifyContent: "flex-start" },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  bubble: { maxWidth: "80%", borderRadius: 18, padding: 14 },
  userBubble: { borderBottomRightRadius: 4 },
  aiBubble: { borderBottomLeftRadius: 4, borderWidth: 1 },
  bubbleText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  suggestions: { paddingVertical: 20, gap: 12 },
  suggestTitle: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  suggestGrid: { gap: 8 },
  suggestChip: { padding: 14, borderRadius: 14, borderWidth: 1 },
  suggestText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  inputArea: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", borderRadius: 20, borderWidth: 1.5, paddingLeft: 16, paddingRight: 6, paddingVertical: 6 },
  textInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", maxHeight: 120, paddingVertical: 8 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  disclaimer: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
});
