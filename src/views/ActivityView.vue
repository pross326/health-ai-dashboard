<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">Activity</h1>
        <p class="text-caption mt-1" style="color:#4B5563">Steps, calories & exercise trends</p>
      </div>
      <v-btn-toggle v-model="range" color="primary" variant="outlined" density="compact" rounded="lg">
        <v-btn value="30">30d</v-btn>
        <v-btn value="60">60d</v-btn>
        <v-btn value="90">90d</v-btn>
      </v-btn-toggle>
    </div>

    <!-- ── Goal rings ─────────────────────────────────────── -->
    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <p class="metric-label mb-2">Steps Goal</p>
            <apexchart type="radialBar" height="160" :options="stepGoalOpts" :series="[stepGoalPct]" />
            <p class="text-caption" style="color:#64748B">
              Today: <strong style="color:#E2E8F0">{{ healthStore.stepsToday.toLocaleString() }}</strong> / 10,000
            </p>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <p class="metric-label mb-2">Calories Goal</p>
            <apexchart type="radialBar" height="160" :options="calGoalOpts" :series="[calGoalPct]" />
            <p class="text-caption" style="color:#64748B">
              Today: <strong style="color:#E2E8F0">{{ healthStore.caloriesToday }}</strong> / 600 kcal
            </p>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <p class="metric-label mb-2">Exercise Goal</p>
            <apexchart type="radialBar" height="160" :options="exGoalOpts" :series="[exGoalPct]" />
            <p class="text-caption" style="color:#64748B">
              Today: <strong style="color:#E2E8F0">{{ healthStore.exerciseToday }}</strong> / 30 min
            </p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── Steps Chart ─────────────────────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-4 flex-wrap gap-2">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Daily Steps</h3>
            <p class="text-caption" style="color:#4B5563">Last {{ range }} days</p>
          </div>
          <div class="d-flex gap-3">
            <div class="stat-chip">
              <span class="stat-chip__label">Best Day</span>
              <span class="stat-chip__value" style="color:#7C4DFF">{{ bestSteps.toLocaleString() }}</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip__label">Avg</span>
              <span class="stat-chip__value" style="color:#7C4DFF">{{ avgSteps.toLocaleString() }}</span>
            </div>
            <div class="stat-chip">
              <span class="stat-chip__label">Streak</span>
              <span class="stat-chip__value" style="color:#00E676">{{ streak }}d</span>
            </div>
          </div>
        </div>
        <apexchart type="bar" height="240" :options="stepsOpts" :series="stepsSeries" />
      </v-card-text>
    </v-card>

    <!-- ── Calories + Exercise side by side ─────────────────── -->
    <v-row>
      <v-col cols="12" md="6">
        <v-card class="glass-card">
          <v-card-text class="pa-5">
            <h3 class="text-subtitle-1 font-weight-bold mb-1">Active Calories</h3>
            <p class="text-caption mb-4" style="color:#4B5563">Avg {{ healthStore.caloriesAvg30 }} kcal/day (30d)</p>
            <apexchart type="area" height="200" :options="calOpts" :series="calSeries" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card class="glass-card">
          <v-card-text class="pa-5">
            <h3 class="text-subtitle-1 font-weight-bold mb-1">Exercise Minutes</h3>
            <p class="text-caption mb-4" style="color:#4B5563">Avg {{ healthStore.exerciseAvg30 }} min/day (30d)</p>
            <apexchart type="bar" height="200" :options="exOpts" :series="exSeries" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHealthStore } from '@/stores/healthStore'
import { barChartOptions, areaChartOptions, radialOptions } from '@/utils/chartOptions'

const healthStore = useHealthStore()
const range = ref('30')

const slicedSteps = computed(() => healthStore.steps.slice(-parseInt(range.value)))
const slicedCals  = computed(() => healthStore.calories.slice(-parseInt(range.value)))
const slicedEx    = computed(() => healthStore.exercise.slice(-parseInt(range.value)))

const avgSteps  = computed(() => {
  const d = slicedSteps.value
  return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
})
const bestSteps = computed(() => Math.max(...slicedSteps.value.map(d => d.value), 0))
const streak = computed(() => {
  let count = 0
  const rev = [...healthStore.steps].reverse()
  for (const d of rev) {
    if (d.value >= 7000) count++
    else break
  }
  return count
})

// ── Radial goal options ────────────────────────────────────
const stepGoalPct = computed(() => Math.min(Math.round((healthStore.stepsToday / 10000) * 100), 100))
const calGoalPct  = computed(() => Math.min(Math.round((healthStore.caloriesToday / 600) * 100), 100))
const exGoalPct   = computed(() => Math.min(Math.round((healthStore.exerciseToday / 30) * 100), 100))

const stepGoalOpts = computed(() => radialOptions({ label: 'Steps',    color: '#7C4DFF' }))
const calGoalOpts  = computed(() => radialOptions({ label: 'Calories', color: '#FF6B9D' }))
const exGoalOpts   = computed(() => radialOptions({ label: 'Exercise', color: '#00E676' }))

// ── Chart series + options ─────────────────────────────────
const stepsSeries = computed(() => [{ name: 'Steps', data: slicedSteps.value.map(d => d.value) }])
const stepsOpts   = computed(() => ({
  ...barChartOptions({ categories: slicedSteps.value.map(d => d.date), color: '#7C4DFF', label: 'Steps' }),
  annotations: {
    yaxis: [{
      y: 10000,
      borderColor: 'rgba(124,77,255,0.4)',
      strokeDashArray: 5,
      label: { text: 'Goal', style: { color: '#7C4DFF', background: 'transparent', fontSize: '11px' } }
    }]
  }
}))

const calSeries = computed(() => [{ name: 'Active Calories', data: slicedCals.value.map(d => d.value) }])
const calOpts   = computed(() => areaChartOptions({
  categories: slicedCals.value.map(d => d.date),
  colors: ['#FF6B9D'],
  labels: ['Calories'],
  unit: 'kcal'
}))

const exSeries = computed(() => [{ name: 'Exercise', data: slicedEx.value.map(d => d.value) }])
const exOpts   = computed(() => barChartOptions({
  categories: slicedEx.value.map(d => d.date),
  color: '#00E676',
  label: 'Minutes',
  unit: 'min'
}))
</script>

<style scoped>
.stat-chip {
  display: flex; flex-direction: column; align-items: center;
  background: rgba(255,255,255,0.04); border-radius: 10px;
  padding: 6px 12px; border: 1px solid rgba(255,255,255,0.06);
}
.stat-chip__label { font-size: 0.65rem; color: #64748B; text-transform: uppercase; letter-spacing: 0.08em; }
.stat-chip__value { font-size: 0.95rem; font-weight: 700; }
</style>
