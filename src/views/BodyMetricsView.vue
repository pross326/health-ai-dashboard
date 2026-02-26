<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">Body Metrics</h1>
        <p class="text-caption mt-1" style="color:#4B5563">Weight & body composition trends</p>
      </div>
      <v-btn-toggle v-model="range" color="success" variant="outlined" density="compact" rounded="lg">
        <v-btn value="30">30d</v-btn>
        <v-btn value="60">60d</v-btn>
        <v-btn value="90">90d</v-btn>
      </v-btn-toggle>
    </div>

    <!-- ── Stats Row ─────────────────────────────────────── -->
    <v-row class="mb-4">
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="success" size="28" class="mb-2">mdi-scale-bathroom</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#00E676">{{ healthStore.weightLatest }}</div>
            <div class="text-caption mt-1" style="color:#64748B">lbs current</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon :color="healthStore.weightChange30 <= 0 ? 'success' : 'error'" size="28" class="mb-2">
              {{ healthStore.weightChange30 <= 0 ? 'mdi-trending-down' : 'mdi-trending-up' }}
            </v-icon>
            <div
              class="text-h4 font-weight-bold"
              :style="{ color: healthStore.weightChange30 <= 0 ? '#00E676' : '#FF5252' }"
            >
              {{ healthStore.weightChange30 > 0 ? '+' : '' }}{{ healthStore.weightChange30 }}
            </div>
            <div class="text-caption mt-1" style="color:#64748B">lbs (30 days)</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="info" size="28" class="mb-2">mdi-percent</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#40C4FF">{{ healthStore.bodyFatLatest }}</div>
            <div class="text-caption mt-1" style="color:#64748B">% body fat</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="warning" size="28" class="mb-2">mdi-calculator</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#FFD740">{{ projectedLoss }}</div>
            <div class="text-caption mt-1" style="color:#64748B">lbs projected/mo</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── Weight Trend ──────────────────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-4">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Weight Trend</h3>
            <p class="text-caption" style="color:#4B5563">Daily weigh-ins with trend line</p>
          </div>
          <div class="d-flex gap-2">
            <v-chip
              color="success" variant="tonal" size="small"
              v-if="healthStore.weightChange30 < 0"
            >
              On track 🎯
            </v-chip>
          </div>
        </div>
        <apexchart type="line" height="240" :options="weightOpts" :series="weightSeries" />
      </v-card-text>
    </v-card>

    <!-- ── Body Fat + Rate of Change ─────────────────────── -->
    <v-row>
      <v-col cols="12" md="6">
        <v-card class="glass-card">
          <v-card-text class="pa-5">
            <h3 class="text-subtitle-1 font-weight-bold mb-1">Body Fat %</h3>
            <p class="text-caption mb-4" style="color:#4B5563">Composition over time</p>
            <apexchart type="area" height="200" :options="bfOpts" :series="bfSeries" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card class="glass-card">
          <v-card-text class="pa-5">
            <h3 class="text-subtitle-1 font-weight-bold mb-4">Body Fat Reference</h3>
            <div v-for="zone in bfZones" :key="zone.label" class="bf-zone mb-3">
              <div class="d-flex justify-space-between align-center mb-1">
                <div class="d-flex align-center gap-2">
                  <span class="zone-dot" :style="{ background: zone.color }" />
                  <span class="text-body-2" style="color:#E2E8F0">{{ zone.label }}</span>
                </div>
                <span class="text-caption font-weight-bold" :style="{ color: zone.color }">
                  {{ zone.range }}
                </span>
              </div>
              <v-progress-linear
                :model-value="zone.barPct"
                :color="zone.color"
                bg-color="rgba(255,255,255,0.04)"
                height="4"
                rounded
              />
              <div
                v-if="isInZone(zone)"
                class="text-caption mt-1"
                style="color:#00E5FF"
              >
                ← You are here
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHealthStore } from '@/stores/healthStore'
import { lineChartOptions, areaChartOptions } from '@/utils/chartOptions'

const healthStore = useHealthStore()
const range = ref('30')

const slicedWeight = computed(() => healthStore.weight.slice(-parseInt(range.value)))
const slicedBF     = computed(() => healthStore.bodyFat.slice(-parseInt(range.value)))

// ── Projected monthly loss ─────────────────────────────────
const projectedLoss = computed(() => {
  const w = healthStore.weight
  if (w.length < 30) return '—'
  const first = w.slice(-30)[0]?.value
  const last  = w.at(-1)?.value
  if (!first || !last) return '—'
  const rate = ((last - first) / 30) * 30
  return Math.abs(rate.toFixed(1))
})

// ── Weight chart ──────────────────────────────────────────
const weightSeries = computed(() => [
  { name: 'Weight', data: slicedWeight.value.map(d => d.value) },
])
const weightOpts = computed(() => ({
  ...lineChartOptions({
    categories: slicedWeight.value.map(d => d.date),
    color: '#00E676',
    label: 'Weight',
    unit: 'lbs',
    strokeWidth: 3
  }),
  stroke: { curve: 'smooth', width: [3] }
}))

// ── Body fat chart ─────────────────────────────────────────
const bfSeries = computed(() => [{ name: 'Body Fat', data: slicedBF.value.map(d => d.value) }])
const bfOpts   = computed(() => areaChartOptions({
  categories: slicedBF.value.map(d => d.date),
  colors: ['#40C4FF'],
  labels: ['Body Fat %'],
  unit: '%'
}))

// ── Body fat reference zones (men) ────────────────────────
const bfZones = [
  { label: 'Essential',  range: '2–5%',   color: '#FF5252', min: 2,  max: 5,  barPct: 15 },
  { label: 'Athletes',   range: '6–13%',  color: '#FF6B9D', min: 6,  max: 13, barPct: 30 },
  { label: 'Fitness',    range: '14–17%', color: '#00E676', min: 14, max: 17, barPct: 55 },
  { label: 'Acceptable', range: '18–24%', color: '#FFD740', min: 18, max: 24, barPct: 75 },
  { label: 'Obese',      range: '25%+',   color: '#FF5252', min: 25, max: 100, barPct: 95 }
]

function isInZone(zone) {
  const bf = healthStore.bodyFatLatest
  return bf >= zone.min && bf <= zone.max
}
</script>

<style scoped>
.bf-zone { }
.zone-dot { width:10px; height:10px; border-radius:50%; display:inline-block; }
</style>
