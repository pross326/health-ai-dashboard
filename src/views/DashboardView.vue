<template>
  <div class="page-container">
    <!-- ── Header ─────────────────────────────────────────── -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">
          Good {{ greeting }}, <span class="gradient-text">{{ settings.userName }}</span> 👋
        </h1>
        <p class="text-caption mt-1" style="color:#4B5563">
          {{ today }} &nbsp;·&nbsp;
          <span :class="healthStore.isUsingDemo ? 'text-warning' : 'text-success'">
            {{ healthStore.isUsingDemo ? 'Demo data' : 'Your real data' }}
          </span>
        </p>
      </div>
      <v-btn
        color="primary"
        variant="tonal"
        prepend-icon="mdi-import"
        rounded="lg"
        @click="showImport = true"
      >
        Import Health Data
      </v-btn>
    </div>

    <!-- ── 4 Metric Cards ────────────────────────────────── -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          label="Steps Today"
          :value="healthStore.stepsToday"
          unit="steps"
          icon="mdi-walk"
          color="#7C4DFF"
          :trend-value="healthStore.stepsTrend"
          :subtitle="`30-day avg: ${healthStore.stepsAvg30.toLocaleString()}`"
          :spark-data="healthStore.stepsLast30.map(d => d.value)"
        />
      </v-col>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          label="Last Night's Sleep"
          :value="healthStore.sleepLastNight"
          unit="hrs"
          icon="mdi-sleep"
          color="#00E5FF"
          :trend-value="healthStore.sleepTrend"
          :subtitle="`30-day avg: ${healthStore.sleepAvg30} hrs`"
          :spark-data="healthStore.sleepLast30.map(d => d.duration)"
          format="float"
        />
      </v-col>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          label="Resting Heart Rate"
          :value="healthStore.heartRateToday"
          unit="bpm"
          icon="mdi-heart-pulse"
          color="#FF6B9D"
          :trend-value="healthStore.heartRateTrend"
          :subtitle="`30-day avg: ${healthStore.heartRateAvg30} bpm`"
          :spark-data="healthStore.heartRateLast30.map(d => d.value)"
        />
      </v-col>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          label="HRV (SDNN)"
          :value="healthStore.hrvToday"
          unit="ms"
          icon="mdi-pulse"
          color="#FFD740"
          :trend-value="healthStore.hrvTrend"
          :subtitle="`30-day avg: ${healthStore.hrvAvg30} ms`"
          :spark-data="healthStore.hrvLast30.map(d => d.value)"
        />
      </v-col>
    </v-row>

    <!-- ── Activity Chart + Weekly Overview ─────────────── -->
    <v-row class="mb-4">
      <v-col cols="12" lg="8">
        <v-card class="glass-card" style="height: 100%">
          <v-card-text class="pa-5">
            <div class="d-flex align-center justify-space-between mb-4">
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">Daily Steps — Last 30 Days</h3>
                <p class="text-caption" style="color:#4B5563">Daily step count vs. 10,000 goal</p>
              </div>
              <v-chip color="primary" variant="tonal" size="small">
                Avg {{ healthStore.stepsAvg30.toLocaleString() }}
              </v-chip>
            </div>
            <apexchart
              type="bar"
              height="220"
              :options="stepsChartOptions"
              :series="stepsSeries"
            />
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card class="glass-card" style="height: 100%">
          <v-card-text class="pa-5">
            <h3 class="text-subtitle-1 font-weight-bold mb-4">This Week at a Glance</h3>
            <div
              v-for="item in weeklyStats"
              :key="item.label"
              class="weekly-stat mb-4"
            >
              <div class="d-flex justify-space-between align-center mb-1">
                <div class="d-flex align-center gap-2">
                  <v-icon :color="item.color" size="16">{{ item.icon }}</v-icon>
                  <span class="text-caption" style="color:#94A3B8">{{ item.label }}</span>
                </div>
                <span class="text-body-2 font-weight-bold" :style="{ color: item.color }">
                  {{ item.value }}
                </span>
              </div>
              <v-progress-linear
                :model-value="item.pct"
                :color="item.color"
                bg-color="rgba(255,255,255,0.06)"
                height="5"
                rounded
              />
            </div>

            <v-divider style="opacity:0.08" class="my-4" />

            <!-- Weight delta -->
            <div class="d-flex align-center justify-space-between">
              <div class="d-flex align-center gap-2">
                <v-icon color="#00E676" size="16">mdi-scale-bathroom</v-icon>
                <span class="text-caption" style="color:#94A3B8">Weight (30d)</span>
              </div>
              <span
                class="text-body-2 font-weight-bold"
                :class="healthStore.weightChange30 <= 0 ? 'text-success' : 'text-error'"
              >
                {{ healthStore.weightChange30 > 0 ? '+' : '' }}{{ healthStore.weightChange30 }} lbs
              </span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── Sleep + AI Summary ────────────────────────────── -->
    <v-row>
      <v-col cols="12" lg="7">
        <v-card class="glass-card">
          <v-card-text class="pa-5">
            <div class="d-flex align-center justify-space-between mb-4">
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">Sleep — Last 14 Nights</h3>
                <p class="text-caption" style="color:#4B5563">Hours by sleep stage</p>
              </div>
              <v-chip color="secondary" variant="tonal" size="small">
                Avg {{ healthStore.sleepAvg30 }} hrs
              </v-chip>
            </div>
            <apexchart
              type="bar"
              height="200"
              :options="sleepChartOptions"
              :series="sleepSeries"
            />
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card class="glass-card ai-summary-card" style="height:100%">
          <v-card-text class="pa-5 d-flex flex-column" style="height:100%">
            <div class="d-flex align-center gap-2 mb-4">
              <div class="ai-icon">
                <v-icon color="primary" size="20">mdi-brain</v-icon>
              </div>
              <div>
                <h3 class="text-subtitle-1 font-weight-bold">AI Snapshot</h3>
                <p class="text-caption" style="color:#4B5563">Quick health overview</p>
              </div>
            </div>

            <div v-if="!settings.claudeApiKey" class="no-key-state">
              <v-icon size="32" color="primary" style="opacity:0.5" class="mb-2">mdi-key-outline</v-icon>
              <p class="text-body-2 text-center mb-3" style="color:#64748B">
                Add your Claude API key in Settings to unlock AI analysis
              </p>
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                to="/settings"
                prepend-icon="mdi-cog"
              >
                Go to Settings
              </v-btn>
            </div>

            <div v-else-if="!aiSnapshotText && !aiLoading" class="no-key-state">
              <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-brain"
                :loading="aiLoading"
                @click="loadAISnapshot"
              >
                Generate AI Snapshot
              </v-btn>
            </div>

            <div v-else-if="aiLoading" class="d-flex flex-column align-center justify-center" style="flex:1">
              <v-progress-circular indeterminate color="primary" size="32" class="mb-3" />
              <p class="text-caption" style="color:#64748B">Analyzing your data...</p>
            </div>

            <div v-else class="ai-response" v-html="renderedAI" />

            <v-btn
              v-if="aiSnapshotText && !aiLoading"
              color="primary"
              variant="text"
              size="small"
              to="/ai"
              append-icon="mdi-arrow-right"
              class="mt-3 align-self-end"
            >
              Full AI Insights
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Data Import Dialog -->
    <DataImport v-model="showImport" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import MetricCard from '@/components/MetricCard.vue'
import DataImport from '@/components/DataImport.vue'
import { useHealthStore } from '@/stores/healthStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { barChartOptions, stackedBarOptions } from '@/utils/chartOptions'
import { analyzeHealth } from '@/utils/claude'

const healthStore = useHealthStore()
const settings    = useSettingsStore()
const showImport  = ref(false)
const aiSnapshotText = ref('')
const aiLoading   = ref(false)

const today    = dayjs().format('dddd, MMMM D, YYYY')
const hour     = dayjs().hour()
const greeting = computed(() => hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening')

// ── Steps chart ───────────────────────────────────────────
const stepsCategories = computed(() => healthStore.stepsLast30.map(d => d.date))
const stepsSeries = computed(() => [{
  name: 'Steps',
  data: healthStore.stepsLast30.map(d => d.value)
}])
const stepsChartOptions = computed(() => ({
  ...barChartOptions({
    categories: stepsCategories.value,
    color: '#7C4DFF',
    label: 'Steps',
    unit: ''
  }),
  annotations: {
    yaxis: [{
      y: 10000,
      borderColor: 'rgba(124,77,255,0.5)',
      strokeDashArray: 4,
      label: {
        text: 'Goal: 10k',
        style: { color: '#7C4DFF', background: 'transparent', fontSize: '11px' }
      }
    }]
  }
}))

// ── Sleep chart ───────────────────────────────────────────
const sleepData = computed(() => healthStore.sleep.slice(-14))
const sleepSeries = computed(() => [
  { name: 'REM',   data: sleepData.value.map(d => parseFloat((d.rem || 0).toFixed(1)))  },
  { name: 'Deep',  data: sleepData.value.map(d => parseFloat((d.deep || 0).toFixed(1))) },
  { name: 'Core',  data: sleepData.value.map(d => parseFloat((d.core || 0).toFixed(1))) },
  { name: 'Awake', data: sleepData.value.map(d => parseFloat((d.awake || 0).toFixed(1)))}
])
const sleepChartOptions = computed(() => stackedBarOptions({
  categories: sleepData.value.map(d => d.date),
  colors: ['#7C4DFF', '#00E5FF', '#00E676', '#FF5252'],
  unit: 'hr'
}))

// ── Weekly stats ──────────────────────────────────────────
const weeklyStats = computed(() => {
  const last7Steps = healthStore.steps.slice(-7)
  const last7Cals  = healthStore.calories.slice(-7)
  const last7Exer  = healthStore.exercise.slice(-7)

  const avgSteps = last7Steps.length
    ? Math.round(last7Steps.reduce((s, d) => s + d.value, 0) / last7Steps.length) : 0
  const avgCals  = last7Cals.length
    ? Math.round(last7Cals.reduce((s, d)  => s + d.value, 0) / last7Cals.length)  : 0
  const avgExer  = last7Exer.length
    ? Math.round(last7Exer.reduce((s, d)  => s + d.value, 0) / last7Exer.length)  : 0

  return [
    { label: 'Avg Daily Steps',    value: avgSteps.toLocaleString(), icon: 'mdi-walk',      color: '#7C4DFF', pct: Math.min((avgSteps / 10000) * 100, 100) },
    { label: 'Avg Active Calories',value: `${avgCals} kcal`,         icon: 'mdi-fire',      color: '#FF6B9D', pct: Math.min((avgCals / 600) * 100, 100)   },
    { label: 'Avg Exercise Min',   value: `${avgExer} min`,          icon: 'mdi-dumbbell',  color: '#00E676', pct: Math.min((avgExer / 60) * 100, 100)    },
    { label: 'Avg Sleep',          value: `${healthStore.sleepAvg30} hrs`, icon: 'mdi-sleep', color: '#00E5FF', pct: Math.min((healthStore.sleepAvg30 / 9) * 100, 100) }
  ]
})

// ── AI Snapshot ───────────────────────────────────────────
async function loadAISnapshot() {
  aiLoading.value = true
  aiSnapshotText.value = ''
  try {
    const text = await analyzeHealth(
      settings.claudeApiKey,
      healthStore.summaryForAI,
      'Give me a 3-sentence health snapshot: one win, one concern, one action to take today. Be specific with numbers.'
    )
    aiSnapshotText.value = text
  } catch (e) {
    aiSnapshotText.value = `**Error:** ${e.message}`
  } finally {
    aiLoading.value = false
  }
}

// Simple markdown bold renderer
const renderedAI = computed(() => {
  if (!aiSnapshotText.value) return ''
  return aiSnapshotText.value
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
})
</script>

<style scoped>
.weekly-stat { }

.ai-summary-card {
  background: linear-gradient(135deg, rgba(28,37,55,0.9), rgba(17,24,39,0.95)) !important;
}

.ai-icon {
  width: 36px; height: 36px;
  background: linear-gradient(135deg, rgba(124,77,255,0.25), rgba(0,229,255,0.1));
  border-radius: 10px;
  border: 1px solid rgba(124,77,255,0.3);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.no-key-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.ai-response {
  font-size: 0.875rem;
  line-height: 1.7;
  color: #CBD5E1;
  flex: 1;
  overflow-y: auto;
}
.ai-response :deep(strong) { color: #E8EAF6; }
</style>
