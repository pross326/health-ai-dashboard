<template>
  <div class="page-container">
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">
          <span class="gradient-text">AI Health Insights</span>
        </h1>
        <p class="text-caption mt-1" style="color:#4B5563">
          Powered by Claude — analyzing your real Apple Health data
        </p>
      </div>
      <v-chip
        v-if="settings.claudeApiKey"
        color="primary"
        variant="tonal"
        size="small"
        prepend-icon="mdi-check-circle"
      >
        Claude API Connected
      </v-chip>
      <v-btn
        v-else
        color="primary"
        variant="flat"
        size="small"
        to="/settings"
        prepend-icon="mdi-key"
      >
        Add API Key
      </v-btn>
    </div>

    <!-- No API key state -->
    <v-card v-if="!settings.claudeApiKey" class="glass-card text-center py-12">
      <v-icon size="64" color="primary" style="opacity:0.4" class="mb-4">mdi-key-outline</v-icon>
      <h3 class="text-h6 mb-2">Connect Claude AI</h3>
      <p class="text-body-2 mb-6" style="color:#64748B; max-width:400px; margin:0 auto 24px">
        Add your Anthropic API key in Settings to unlock AI-powered health analysis, trend detection, and personalized recommendations.
      </p>
      <v-btn color="primary" variant="flat" to="/settings" prepend-icon="mdi-cog">
        Go to Settings
      </v-btn>
    </v-card>

    <template v-else>
      <!-- Quick Analysis Buttons -->
      <div class="d-flex flex-wrap gap-2 mb-6">
        <v-btn
          v-for="p in quickPrompts"
          :key="p.label"
          :prepend-icon="p.icon"
          variant="tonal"
          color="primary"
          size="small"
          rounded="lg"
          :loading="loading && activePrompt === p.label"
          :disabled="loading"
          @click="runQuickPrompt(p)"
        >
          {{ p.label }}
        </v-btn>
      </div>

      <!-- Main Chat Area -->
      <v-row>
        <v-col cols="12" lg="8">
          <!-- Messages -->
          <div class="chat-window" ref="chatWindow">
            <!-- Empty state -->
            <div v-if="messages.length === 0" class="empty-chat">
              <div class="brain-anim mb-4">
                <v-icon size="56" color="primary" style="opacity:0.5">mdi-brain</v-icon>
              </div>
              <h3 class="text-h6 mb-2" style="color:#94A3B8">Ask me anything about your health</h3>
              <p class="text-body-2" style="color:#4B5563">
                I have full context of your Apple Health data — steps, sleep, heart rate, HRV, and body metrics.
              </p>
            </div>

            <!-- Message list -->
            <div
              v-for="(msg, i) in messages"
              :key="i"
              class="message"
              :class="msg.role === 'user' ? 'message--user' : 'message--ai'"
            >
              <div v-if="msg.role === 'assistant'" class="message__avatar">
                <v-icon size="18" color="primary">mdi-brain</v-icon>
              </div>
              <div class="message__bubble" :class="msg.role === 'user' ? 'bubble--user' : 'bubble--ai'">
                <div
                  class="message__text"
                  v-html="renderMarkdown(msg.content)"
                />
                <div class="message__time">{{ msg.time }}</div>
              </div>
              <div v-if="msg.role === 'user'" class="message__avatar message__avatar--user">
                <v-icon size="16" color="white">mdi-account</v-icon>
              </div>
            </div>

            <!-- Streaming indicator -->
            <div v-if="streaming" class="message message--ai">
              <div class="message__avatar">
                <v-icon size="18" color="primary">mdi-brain</v-icon>
              </div>
              <div class="message__bubble bubble--ai">
                <div class="message__text" v-html="renderMarkdown(streamingText)" />
                <span class="streaming-cursor">▋</span>
              </div>
            </div>
          </div>

          <!-- Input -->
          <div class="chat-input-bar mt-3">
            <v-text-field
              v-model="userInput"
              placeholder="Ask about your sleep quality, recovery score, weight trend..."
              variant="outlined"
              hide-details
              rounded="xl"
              class="chat-input"
              :disabled="loading"
              @keydown.enter.prevent="sendMessage"
            >
              <template #append-inner>
                <v-btn
                  icon
                  variant="flat"
                  color="primary"
                  size="small"
                  :loading="loading"
                  :disabled="!userInput.trim() || loading"
                  @click="sendMessage"
                >
                  <v-icon>mdi-send</v-icon>
                </v-btn>
              </template>
            </v-text-field>
            <v-btn
              v-if="messages.length > 0"
              icon="mdi-delete-sweep-outline"
              variant="text"
              color="error"
              size="small"
              class="ml-2"
              @click="clearChat"
            />
          </div>
        </v-col>

        <!-- Sidebar: Data summary used by AI -->
        <v-col cols="12" lg="4">
          <v-card class="glass-card">
            <v-card-text class="pa-4">
              <h3 class="text-subtitle-2 font-weight-bold mb-3" style="color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em">
                Data Claude Can See
              </h3>
              <div v-for="item in contextItems" :key="item.label" class="context-item mb-3">
                <div class="d-flex align-center gap-2 mb-1">
                  <v-icon :color="item.color" size="16">{{ item.icon }}</v-icon>
                  <span class="text-caption font-weight-medium" style="color:#94A3B8">{{ item.label }}</span>
                </div>
                <span class="text-body-2 font-weight-bold" :style="{ color: item.color }">
                  {{ item.value }}
                </span>
              </div>

              <v-divider style="opacity:0.08" class="my-3" />

              <p class="text-caption" style="color:#4B5563; line-height:1.6">
                <v-icon size="14" color="success" class="mr-1">mdi-shield-check</v-icon>
                Your data stays on your device. Only the summary above is sent to Claude when you ask a question.
              </p>
            </v-card-text>
          </v-card>

          <!-- Suggested questions -->
          <v-card class="glass-card mt-3">
            <v-card-text class="pa-4">
              <h3 class="text-subtitle-2 font-weight-bold mb-3" style="color:#94A3B8; text-transform:uppercase; letter-spacing:0.08em">
                Suggested Questions
              </h3>
              <v-btn
                v-for="q in suggestedQuestions"
                :key="q"
                variant="text"
                size="small"
                class="suggestion-btn mb-1 text-left"
                :disabled="loading"
                @click="userInput = q"
              >
                <v-icon start size="14" color="primary">mdi-chat-question-outline</v-icon>
                <span style="white-space:normal; text-align:left">{{ q }}</span>
              </v-btn>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue'
import dayjs from 'dayjs'
import { useHealthStore } from '@/stores/healthStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { analyzeHealth, quickPrompts } from '@/utils/claude'

const healthStore = useHealthStore()
const settings    = useSettingsStore()

const messages    = ref([])
const userInput   = ref('')
const loading     = ref(false)
const streaming   = ref(false)
const streamingText = ref('')
const activePrompt  = ref('')
const chatWindow  = ref(null)

async function sendMessage() {
  const text = userInput.value.trim()
  if (!text || loading.value) return

  messages.value.push({ role: 'user', content: text, time: dayjs().format('h:mm A') })
  userInput.value = ''
  await nextTick()
  scrollToBottom()

  await callClaude(text)
}

async function runQuickPrompt(prompt) {
  activePrompt.value = prompt.label
  if (prompt.prompt) {
    messages.value.push({ role: 'user', content: prompt.label, time: dayjs().format('h:mm A') })
    await nextTick()
    scrollToBottom()
  }
  await callClaude(prompt.prompt)
  activePrompt.value = ''
}

async function callClaude(question) {
  loading.value = true
  streaming.value = true
  streamingText.value = ''
  await nextTick()
  scrollToBottom()

  try {
    await analyzeHealth(
      settings.claudeApiKey,
      healthStore.summaryForAI,
      question,
      (chunk) => {
        streamingText.value += chunk
        scrollToBottom()
      }
    )

    messages.value.push({
      role: 'assistant',
      content: streamingText.value,
      time: dayjs().format('h:mm A')
    })
  } catch (e) {
    messages.value.push({
      role: 'assistant',
      content: `**Error:** ${e.message}\n\nMake sure your Claude API key is correct in Settings.`,
      time: dayjs().format('h:mm A')
    })
  } finally {
    streaming.value = false
    loading.value   = false
    streamingText.value = ''
    await nextTick()
    scrollToBottom()
  }
}

function scrollToBottom() {
  if (chatWindow.value) {
    chatWindow.value.scrollTop = chatWindow.value.scrollHeight
  }
}

function clearChat() {
  messages.value = []
  streamingText.value = ''
}

/** Very lightweight markdown renderer */
function renderMarkdown(text) {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^### (.*?)$/gm, '<h4 class="ai-h4">$1</h4>')
    .replace(/^## (.*?)$/gm,  '<h3 class="ai-h3">$1</h3>')
    .replace(/^- (.*?)$/gm,  '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>')
    .replace(/$/, '</p>')
}

// ── Context sidebar ────────────────────────────────────────
const contextItems = computed(() => {
  const s = healthStore.summaryForAI
  return [
    { label: 'Avg Steps',        icon: 'mdi-walk',         color: '#7C4DFF', value: `${s.steps.avg.toLocaleString()}/day` },
    { label: 'Avg Sleep',        icon: 'mdi-sleep',        color: '#00E5FF', value: `${s.sleep.avgHours} hrs/night` },
    { label: 'Resting HR',       icon: 'mdi-heart-pulse',  color: '#FF6B9D', value: `${s.heartRate.restingAvg} bpm` },
    { label: 'Avg HRV',          icon: 'mdi-pulse',        color: '#FFD740', value: `${s.hrv.avg} ms` },
    { label: 'Current Weight',   icon: 'mdi-scale',        color: '#00E676', value: `${s.weight.current} lbs` },
    { label: 'Weight Change',    icon: 'mdi-trending-down',color: '#00E676', value: `${s.weight.change30Days > 0 ? '+' : ''}${s.weight.change30Days} lbs (30d)` },
    { label: 'Body Fat',         icon: 'mdi-percent',      color: '#40C4FF', value: `${s.bodyFat.current}%` },
    { label: 'Avg Calories',     icon: 'mdi-fire',         color: '#FF6B9D', value: `${s.activeCalories.avg} kcal/day` },
    { label: 'Avg Exercise',     icon: 'mdi-dumbbell',     color: '#00E676', value: `${s.exerciseMinutes.avg} min/day` },
  ]
})

const suggestedQuestions = [
  "Am I overtraining based on my HRV and heart rate?",
  "What's the connection between my sleep and step count?",
  "How should I adjust my training this week based on recovery?",
  "Give me a realistic weight loss projection based on my trends.",
  "What time should I be going to sleep based on my data?",
]
</script>

<style scoped>
.chat-window {
  background: rgba(10, 14, 26, 0.6);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 20px;
  padding: 24px;
  min-height: 480px;
  max-height: 580px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px;
}

.message {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.message--user { flex-direction: row-reverse; }

.message__avatar {
  width: 32px; height: 32px;
  background: linear-gradient(135deg, rgba(124,77,255,0.25), rgba(0,229,255,0.1));
  border: 1px solid rgba(124,77,255,0.3);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.message__avatar--user {
  background: linear-gradient(135deg, #7C4DFF, #00E5FF);
  border: none;
}

.message__bubble {
  max-width: 85%;
  padding: 12px 16px;
  border-radius: 16px;
  position: relative;
}
.bubble--ai {
  background: rgba(28,37,55,0.9);
  border: 1px solid rgba(255,255,255,0.07);
  border-top-left-radius: 4px;
}
.bubble--user {
  background: linear-gradient(135deg, rgba(124,77,255,0.3), rgba(0,229,255,0.15));
  border: 1px solid rgba(124,77,255,0.3);
  border-top-right-radius: 4px;
}

.message__text {
  font-size: 0.875rem;
  line-height: 1.7;
  color: #CBD5E1;
}
.message__text :deep(strong) { color: #E8EAF6; }
.message__text :deep(p)      { margin: 0 0 8px; }
.message__text :deep(p:last-child) { margin-bottom: 0; }
.message__text :deep(ul)     { padding-left: 18px; margin: 4px 0 8px; }
.message__text :deep(li)     { margin-bottom: 4px; }
.message__text :deep(.ai-h3) { font-size: 1rem; font-weight: 700; color: #E8EAF6; margin: 12px 0 6px; }
.message__text :deep(.ai-h4) { font-size: 0.9rem; font-weight: 600; color: #CBD5E1; margin: 8px 0 4px; }

.message__time {
  font-size: 0.65rem;
  color: #4B5563;
  margin-top: 6px;
}

.streaming-cursor {
  display: inline-block;
  animation: blink 0.8s step-end infinite;
  color: #7C4DFF;
  font-weight: bold;
  margin-left: 2px;
}
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

.chat-input-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}
.chat-input :deep(.v-field) {
  background: rgba(17,24,39,0.9) !important;
  border-color: rgba(124,77,255,0.3) !important;
}

.context-item {
  border-bottom: 1px solid rgba(255,255,255,0.04);
  padding-bottom: 8px;
}

.suggestion-btn {
  width: 100%;
  height: auto !important;
  padding: 6px 8px !important;
  justify-content: flex-start !important;
  border-radius: 8px !important;
}
.suggestion-btn:hover {
  background: rgba(124,77,255,0.08) !important;
}
</style>
