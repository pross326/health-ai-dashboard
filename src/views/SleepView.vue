<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">Sleep</h1>
        <p class="text-caption mt-1" style="color:#4B5563">Sleep duration, stages & quality trends</p>
      </div>
      <v-btn-toggle v-model="range" color="secondary" variant="outlined" density="compact" rounded="lg">
        <v-btn value="14">2w</v-btn>
        <v-btn value="30">30d</v-btn>
        <v-btn value="60">60d</v-btn>
      </v-btn-toggle>
    </div>

    <!-- ── Summary Cards ──────────────────────────────────── -->
    <v-row class="mb-4">
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="secondary" size="28" class="mb-2">mdi-clock-outline</v-icon>
            <div class="metric-value" style="color:#00E5FF; font-size:1.8rem">{{ healthStore.sleepAvg30 }}</div>
            <div class="metric-unit mb-1">hrs avg</div>
            <div class="text-caption" style="color:#4B5563">30-day average</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="primary" size="28" class="mb-2">mdi-sleep</v-icon>
            <div class="metric-value" style="color:#7C4DFF; font-size:1.8rem">{{ avgRem }}</div>
            <div class="metric-unit mb-1">hrs REM</div>
            <div class="text-caption" style="color:#4B5563">avg per night</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="info" size="28" class="mb-2">mdi-waves</v-icon>
            <div class="metric-value" style="color:#40C4FF; font-size:1.8rem">{{ avgDeep }}</div>
            <div class="metric-unit mb-1">hrs deep</div>
            <div class="text-caption" style="color:#4B5563">avg per night</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon :color="sleepTrendColor" size="28" class="mb-2">
              {{ healthStore.sleepTrend >= 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
            </v-icon>
            <div class="metric-value" :style="{ color: sleepTrendColor, fontSize:'1.8rem' }">
              {{ healthStore.sleepTrend > 0 ? '+' : '' }}{{ healthStore.sleepTrend }}%
            </div>
            <div class="metric-unit mb-1">trend</div>
            <div class="text-caption" style="color:#4B5563">vs. prev 30 days</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── Sleep Duration Line Chart ──────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-4">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Sleep Duration</h3>
            <p class="text-caption" style="color:#4B5563">Hours per night</p>
          </div>
          <v-chip color="secondary" variant="tonal" size="small">
            Recommended: 7–9 hrs
          </v-chip>
        </div>
        <apexchart type="area" height="220" :options="durationOpts" :series="durationSeries" />
      </v-card-text>
    </v-card>

    <!-- ── Sleep Stages Stacked Bar ───────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-2 flex-wrap gap-2">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Sleep Stages</h3>
            <p class="text-caption" style="color:#4B5563">REM, Deep, Core & Awake by night</p>
          </div>
          <!-- Stage legend -->
          <div class="d-flex gap-3 flex-wrap">
            <div v-for="stage in stages" :key="stage.name" class="stage-badge">
              <span class="stage-dot" :style="{ background: stage.color }" />
              <span class="text-caption" style="color:#94A3B8">{{ stage.name }}</span>
            </div>
          </div>
        </div>
        <apexchart type="bar" height="220" :options="stagesOpts" :series="stagesSeries" />
      </v-card-text>
    </v-card>

    <!-- ── Sleep Quality Tips ─────────────────────────────── -->
    <v-card class="glass-card">
      <v-card-text class="pa-5">
        <h3 class="text-subtitle-1 font-weight-bold mb-4">
          <v-icon color="warning" class="mr-2">mdi-lightbulb-outline</v-icon>
          Sleep Insights
        </h3>
        <v-row>
          <v-col
            v-for="insight in sleepInsights"
            :key="insight.label"
            cols="12" sm="6" md="3"
          >
            <div class="sleep-insight">
              <v-icon :color="insight.color" size="22" class="mb-2">{{ insight.icon }}</v-icon>
              <div class="text-body-2 font-weight-medium mb-1" style="color:#E2E8F0">
                {{ insight.label }}
              </div>
              <div class="text-caption" style="color:#64748B">{{ insight.desc }}</div>
              <v-chip
                :color="insight.status === 'good' ? 'success' : insight.status === 'warning' ? 'warning' : 'error'"
                size="x-small"
                variant="tonal"
                class="mt-2"
              >
                {{ insight.value }}
              </v-chip>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHealthStore } from '@/stores/healthStore'
import { areaChartOptions, stackedBarOptions } from '@/utils/chartOptions'

const healthStore = useHealthStore()
const range = ref('30')

const slicedSleep = computed(() => healthStore.sleep.slice(-parseInt(range.value)))

const avgRem  = computed(() => {
  const d = healthStore.sleepLast30
  return d.length ? parseFloat((d.reduce((s, i) => s + (i.rem  || 0), 0) / d.length).toFixed(1)) : 0
})
const avgDeep = computed(() => {
  const d = healthStore.sleepLast30
  return d.length ? parseFloat((d.reduce((s, i) => s + (i.deep || 0), 0) / d.length).toFixed(1)) : 0
})

const sleepTrendColor = computed(() =>
  healthStore.sleepTrend >= 0 ? '#00E676' : '#FF5252'
)

// ── Duration chart ─────────────────────────────────────────
const durationSeries = computed(() => [{
  name: 'Duration',
  data: slicedSleep.value.map(d => parseFloat(d.duration.toFixed(1)))
}])
const durationOpts = computed(() => ({
  ...areaChartOptions({
    categories: slicedSleep.value.map(d => d.date),
    colors: ['#00E5FF'],
    unit: 'hr'
  }),
  annotations: {
    yaxis: [
      { y: 7, y2: 9, fillColor: 'rgba(0,230,118,0.06)', label: { text: 'Optimal zone', style: { color:'#00E676', background:'transparent', fontSize:'11px' } } },
      { y: 7, borderColor: 'rgba(0,230,118,0.3)', strokeDashArray: 4 },
      { y: 9, borderColor: 'rgba(0,230,118,0.3)', strokeDashArray: 4 }
    ]
  }
}))

// ── Stages chart ──────────────────────────────────────────
const stages = [
  { name: 'REM',   color: '#7C4DFF' },
  { name: 'Deep',  color: '#00E5FF' },
  { name: 'Core',  color: '#00E676' },
  { name: 'Awake', color: '#FF5252' }
]
const stagesSeries = computed(() => [
  { name: 'REM',   data: slicedSleep.value.map(d => parseFloat((d.rem   || 0).toFixed(1))) },
  { name: 'Deep',  data: slicedSleep.value.map(d => parseFloat((d.deep  || 0).toFixed(1))) },
  { name: 'Core',  data: slicedSleep.value.map(d => parseFloat((d.core  || 0).toFixed(1))) },
  { name: 'Awake', data: slicedSleep.value.map(d => parseFloat((d.awake || 0).toFixed(1))) }
])
const stagesOpts = computed(() => stackedBarOptions({
  categories: slicedSleep.value.map(d => d.date),
  colors: stages.map(s => s.color),
  unit: 'hr'
}))

// ── Sleep insights ────────────────────────────────────────
const sleepInsights = computed(() => {
  const avg = healthStore.sleepAvg30
  const rem = avgRem.value
  const deep = avgDeep.value

  return [
    {
      icon: 'mdi-clock-check', color: 'secondary', label: 'Total Sleep',
      desc: 'Adults need 7–9 hours for full recovery.',
      value: `${avg} hrs/night`,
      status: avg >= 7 && avg <= 9 ? 'good' : avg >= 6 ? 'warning' : 'bad'
    },
    {
      icon: 'mdi-brain', color: 'primary', label: 'REM Sleep',
      desc: 'REM supports memory & mood. Target: 1.5–2 hrs.',
      value: `${rem} hrs avg`,
      status: rem >= 1.5 ? 'good' : rem >= 1.0 ? 'warning' : 'bad'
    },
    {
      icon: 'mdi-waves', color: 'info', label: 'Deep Sleep',
      desc: 'Deep sleep drives physical recovery. Target: 1.2–1.7 hrs.',
      value: `${deep} hrs avg`,
      status: deep >= 1.2 ? 'good' : deep >= 0.8 ? 'warning' : 'bad'
    },
    {
      icon: 'mdi-trending-up', color: 'success', label: 'Sleep Trend',
      desc: 'Month-over-month change in sleep duration.',
      value: `${healthStore.sleepTrend > 0 ? '+' : ''}${healthStore.sleepTrend}%`,
      status: healthStore.sleepTrend >= 0 ? 'good' : 'warning'
    }
  ]
})
</script>

<style scoped>
.metric-unit { font-size: 0.8rem; color: #64748B; }

.stage-badge {
  display: flex; align-items: center; gap: 5px;
}
.stage-dot {
  width: 8px; height: 8px; border-radius: 50%; display: inline-block;
}

.sleep-insight {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 12px;
  padding: 16px;
  height: 100%;
}
</style>
