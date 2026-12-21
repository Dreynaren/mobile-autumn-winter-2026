import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { downloadModel, isModelDownloaded, llama } from '@react-native-ai/llama';
import { generateText, streamText, type LanguageModel, type ModelMessage } from 'ai';
import { colors } from '../../theme/colors';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

type ModelStatus =
  | { kind: 'checking' }
  | { kind: 'ready'; label: string }
  | { kind: 'downloading'; progress: number }
  | { kind: 'loading' }
  | { kind: 'unavailable'; reason: string };

const SYSTEM_PROMPT =
  "You are a helpful assistant running entirely on the user's device. Be concise.";

// ~0.6B Q4 — small enough for simulator demos
const LLAMA_MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';

function nextId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function finishReasonLabel(reason: unknown): string {
  if (!reason) return 'empty';
  if (typeof reason === 'string') return reason;
  if (typeof reason === 'object' && reason !== null && 'unified' in reason) {
    return String((reason as { unified: string }).unified);
  }
  return String(reason);
}

export default function ChatScreen() {
  const [status, setStatus] = useState<ModelStatus>({ kind: 'checking' });
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const modelRef = useRef<LanguageModel | null>(null);
  const llamaPathRef = useRef<string | null>(null);

  const enableLlama = useCallback(async () => {
    try {
      const cached = llamaPathRef.current != null || (await isModelDownloaded(LLAMA_MODEL_ID));
      setStatus(cached ? { kind: 'loading' } : { kind: 'downloading', progress: 0 });

      const path =
        llamaPathRef.current ??
        (await downloadModel(LLAMA_MODEL_ID, (progress) => {
          setStatus({ kind: 'downloading', progress: Math.round(progress.percentage) });
        }));
      llamaPathRef.current = path;
      setStatus({ kind: 'loading' });
      const model = llama.languageModel(path);
      await model.prepare();
      modelRef.current = model;
      setStatus({ kind: 'ready', label: 'On-device · Llama (Qwen 0.5B)' });
    } catch (e) {
      setStatus({
        kind: 'unavailable',
        reason: e instanceof Error ? e.message : 'Failed to load Llama model',
      });
    }
  }, []);

  useEffect(() => {
    void enableLlama();
    return () => {
      abortRef.current?.abort();
    };
  }, [enableLlama]);

  const updateAssistant = useCallback((assistantId: string, content: string) => {
    setMessages((current) =>
      current.map((m) => (m.id === assistantId ? { ...m, content } : m)),
    );
  }, []);

  const send = useCallback(async () => {
    const text = input.trim();
    const model = modelRef.current;
    if (!text || sending || status.kind !== 'ready' || !model) return;

    const userMessage: ChatMessage = { id: nextId(), role: 'user', content: text };
    const assistantId = nextId();
    const history: ChatMessage[] = [...messages, userMessage];

    setInput('');
    setSending(true);
    setMessages([...history, { id: assistantId, role: 'assistant', content: '' }]);

    const controller = new AbortController();
    abortRef.current = controller;

    const modelMessages: ModelMessage[] = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      let reply = '';

      const streamed = streamText({
        model,
        system: SYSTEM_PROMPT,
        messages: modelMessages,
        abortSignal: controller.signal,
      });

      for await (const part of streamed.fullStream) {
        if (part.type === 'text-delta') {
          reply += part.text;
          updateAssistant(assistantId, reply);
        } else if (part.type === 'error') {
          throw part.error instanceof Error ? part.error : new Error(String(part.error));
        }
      }

      if (!reply.trim()) {
        const finalText = await streamed.text;
        if (finalText.trim()) {
          reply = finalText;
          updateAssistant(assistantId, reply);
        }
      }

      if (!reply.trim()) {
        const generated = await generateText({
          model,
          system: SYSTEM_PROMPT,
          messages: modelMessages,
          abortSignal: controller.signal,
        });
        reply = generated.text.trim();
        if (reply) {
          updateAssistant(assistantId, reply);
        } else {
          const reason = finishReasonLabel(generated.finishReason);
          updateAssistant(
            assistantId,
            reason === 'content-filter'
              ? 'The model blocked this reply.'
              : `No answer (${reason}). Try a fuller question.`,
          );
        }
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      updateAssistant(assistantId, e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  }, [input, messages, sending, status, updateAssistant]);

  const canSend = input.trim() !== '' && !sending && status.kind === 'ready';
  const isBusy =
    status.kind === 'checking' || status.kind === 'downloading' || status.kind === 'loading';

  const busyLabel =
    status.kind === 'downloading'
      ? `Downloading Llama model… ${status.progress}%`
      : status.kind === 'loading'
        ? 'Loading Llama model…'
        : 'Preparing Llama…';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <View style={styles.banner}>
        {isBusy ? (
          <View style={styles.bannerRow}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.bannerOk}>{busyLabel}</Text>
          </View>
        ) : status.kind === 'ready' ? (
          <Text style={styles.bannerOk}>{status.label}</Text>
        ) : (
          <View style={styles.bannerCol}>
            <Text style={styles.bannerErr}>{status.reason}</Text>
            <Pressable style={styles.fallbackBtn} onPress={() => void enableLlama()}>
              <Text style={styles.fallbackBtnText}>Retry Llama</Text>
            </Pressable>
          </View>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <Text style={styles.empty}>Ask anything. Replies stay on this device.</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.bubbleUser : styles.bubbleAi]}>
            <Text style={item.role === 'user' ? styles.bubbleUserText : styles.bubbleAiText}>
              {item.content || (sending ? '…' : '')}
            </Text>
          </View>
        )}
      />

      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Message"
          placeholderTextColor={colors.textSecondary}
          editable={status.kind === 'ready' && !sending}
          multiline
        />
        <Pressable
          style={[styles.send, !canSend && styles.sendDisabled]}
          onPress={() => void send()}
          disabled={!canSend}
        >
          <Text style={styles.sendText}>{sending ? '…' : 'Send'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  banner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.card,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerCol: {
    gap: 10,
  },
  bannerOk: {
    color: colors.accent,
    fontSize: 13,
    flexShrink: 1,
  },
  bannerErr: {
    color: colors.error,
    fontSize: 13,
  },
  fallbackBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  fallbackBtnText: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 13,
  },
  list: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  empty: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 40,
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bubbleUser: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
  },
  bubbleAi: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
  },
  bubbleUserText: {
    color: colors.background,
    fontSize: 16,
  },
  bubbleAiText: {
    color: colors.textPrimary,
    fontSize: 16,
  },
  composer: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.card,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: colors.card,
    color: colors.textPrimary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  send: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  sendText: {
    color: colors.background,
    fontWeight: '700',
  },
});
