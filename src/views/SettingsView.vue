<template>
  <div class="page-container">
    <div class="mb-6">
      <h1 class="text-h5 font-weight-bold">Settings</h1>
      <p class="text-caption mt-1" style="color:#4B5563">Configure your API key, data, and preferences</p>
    </div>

    <v-row>
      <v-col cols="12" md="8" lg="6">

        <!-- ── Claude API Key ─────────────────────────────── -->
        <v-card class="glass-card mb-4">
          <v-card-text class="pa-6">
            <div class="d-flex align-center gap-3 mb-4">
              <div class="settings-icon settings-icon--primary">
                <v-icon color="primary" size="22">mdi-brain</v-icon>
              </div>
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">Claude API Key</h3>
                <p class="text-caption" style="color:#4B5563">Required for AI analysis</p>
              </div>
            </div>

            <v-text-field
              v-model="apiKeyInput"
              label="Anthropic API Key"
              :type="showKey ? 'text' : 'password'"
              placeholder="sk-ant-api03-..."
              variant="outlined"
              density="comfortable"
              :append-inner-icon="showKey ? 'mdi-eye-off' : 'mdi-eye'"
              class="mb-3"
              @click:append-inner="showKey = !showKey"
            />

            <div class="d-flex gap-2 align-center">
              <v-btn
                color="primary"
                variant="flat"
                size="small"
                :disabled="!apiKeyInput.trim()"
                @click="saveApiKey"
              >
                <v-icon start size="16">mdi-content-save</v-icon>
                Save Key
              </v-btn>
              <v-btn
                v-if="settings.claudeApiKey"
                color="error"
                variant="text"
                size="small"
                @click="removeApiKey"
              >
                Remove
              </v-btn>
              <v-chip
                v-if="settings.claudeApiKey"
                color="success"
                size="x-small"
                variant="tonal"
                prepend-icon="mdi-check-circle"
              >
                Key saved
              </v-chip>
            </div>

            <v-alert type="info" variant="tonal" density="compact" rounded="lg" class="mt-4">
              <strong>Privacy:</strong> Your API key is stored locally in your browser only.
              When you ask a question, only a numeric summary of your health data is sent to Claude — never your raw data.
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                class="text-primary"
                style="text-decoration:none"
              >
                Get your API key →
              </a>
            </v-alert>
          </v-card-text>
        </v-card>

        <!-- ── Profile ───────────────────────────────────── -->
        <v-card class="glass-card mb-4">
          <v-card-text class="pa-6">
            <div class="d-flex align-center gap-3 mb-4">
              <div class="settings-icon settings-icon--secondary">
                <v-icon color="secondary" size="22">mdi-account</v-icon>
              </div>
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">Profile</h3>
                <p class="text-caption" style="color:#4B5563">Personalize your dashboard</p>
              </div>
            </div>
            <v-text-field
              v-model="settings.userName"
              label="Your Name"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-account-outline"
            />
          </v-card-text>
        </v-card>

        <!-- ── Data Management ───────────────────────────── -->
        <v-card class="glass-card mb-4">
          <v-card-text class="pa-6">
            <div class="d-flex align-center gap-3 mb-4">
              <div class="settings-icon" style="background:rgba(0,229,255,0.15)">
                <v-icon color="secondary" size="22">mdi-database</v-icon>
              </div>
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">Health Data</h3>
                <p class="text-caption" style="color:#4B5563">
                  {{ healthStore.isUsingDemo ? 'Using demo data' : `Last imported: ${lastImported}` }}
                </p>
              </div>
            </div>

            <div class="d-flex gap-2 flex-wrap">
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-import"
                @click="showImport = true"
              >
                Import Data
              </v-btn>
              <v-btn
                color="warning"
                variant="tonal"
                size="small"
                prepend-icon="mdi-flask"
                @click="healthStore.initDemo"
              >
                Load Demo Data
              </v-btn>
            </div>

            <div class="mt-4 data-status">
              <div class="d-flex align-center gap-2 mb-1">
                <v-icon
                  :color="healthStore.isUsingDemo ? 'warning' : 'success'"
                  size="16"
                >
                  {{ healthStore.isUsingDemo ? 'mdi-flask' : 'mdi-check-circle' }}
                </v-icon>
                <span class="text-caption" style="color:#94A3B8">
                  {{ healthStore.isUsingDemo ? 'Demo data active — import your Apple Health data for real insights' : 'Your real Apple Health data is loaded' }}
                </span>
              </div>
              <div v-if="healthStore.rawData" class="d-flex flex-wrap gap-2 mt-2">
                <v-chip
                  v-for="metric in dataMetrics"
                  :key="metric.key"
                  size="x-small"
                  variant="tonal"
                  :color="metric.count > 0 ? 'success' : 'error'"
                >
                  {{ metric.label }}: {{ metric.count }} records
                </v-chip>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <!-- ── About ─────────────────────────────────────── -->
        <v-card class="glass-card">
          <v-card-text class="pa-6">
            <div class="d-flex align-center gap-3 mb-4">
              <div class="settings-icon" style="background:rgba(255,215,64,0.15)">
                <v-icon color="warning" size="22">mdi-information-outline</v-icon>
              </div>
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">About HealthAI Dashboard</h3>
                <p class="text-caption" style="color:#4B5563">Built with Vue 3 + Vuetify + Claude AI</p>
              </div>
            </div>
            <div class="tech-badges d-flex flex-wrap gap-2">
              <v-chip v-for="tech in techStack" :key="tech.label" size="small" variant="tonal" :color="tech.color">
                <v-icon start size="14">{{ tech.icon }}</v-icon>
                {{ tech.label }}
              </v-chip>
            </div>
            <p class="text-caption mt-4" style="color:#4B5563; line-height:1.7">
              A personal health analytics dashboard that connects Apple HealthKit data (via iOS Shortcuts)
              with Claude AI for intelligent trend analysis and actionable health recommendations.
              Built as an open portfolio project.
            </p>
          </v-card-text>
        </v-card>

      </v-col>
    </v-row>

    <DataImport v-model="showImport" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import DataImport from '@/components/DataImport.vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useHealthStore }   from '@/stores/healthStore'

const settings    = useSettingsStore()
const healthStore = useHealthStore()

const showImport  = ref(false)
const showKey     = ref(false)
const apiKeyInput = ref(settings.claudeApiKey)

function saveApiKey() {
  settings.setApiKey(apiKeyInput.value.trim())
}

function removeApiKey() {
  settings.setApiKey('')
  apiKeyInput.value = ''
}

const lastImported = computed(() =>
  healthStore.lastImported
    ? dayjs(healthStore.lastImported).format('MMM D, YYYY h:mm A')
    : 'Never'
)

const dataMetrics = computed(() => {
  const d = healthStore.rawData
  if (!d) return []
  return [
    { key: 'stepCount',                  label: 'Steps',    count: d.stepCount?.length                    ?? 0 },
    { key: 'sleepAnalysis',              label: 'Sleep',    count: d.sleepAnalysis?.length                ?? 0 },
    { key: 'heartRate',                  label: 'HR',       count: d.heartRate?.length                    ?? 0 },
    { key: 'heartRateVariabilitySDNN',   label: 'HRV',      count: d.heartRateVariabilitySDNN?.length     ?? 0 },
    { key: 'bodyMass',                   label: 'Weight',   count: d.bodyMass?.length                     ?? 0 },
  ]
})

const techStack = [
  { label: 'Vue 3',      icon: 'mdi-vuejs',       color: 'success'  },
  { label: 'Vuetify 3',  icon: 'mdi-view-grid',   color: 'primary'  },
  { label: 'Claude AI',  icon: 'mdi-brain',        color: 'secondary'},
  { label: 'ApexCharts', icon: 'mdi-chart-line',   color: 'warning'  },
  { label: 'Pinia',      icon: 'mdi-pine-tree',    color: 'error'    },
  { label: 'HealthKit',  icon: 'mdi-apple',        color: 'default'  },
]
</script>

<style scoped>
.settings-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.settings-icon--primary  { background: rgba(124,77,255,0.15); }
.settings-icon--secondary{ background: rgba(0,229,255,0.15);  }
.data-status {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 10px;
  padding: 12px;
}
</style>
