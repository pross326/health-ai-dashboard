<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="text-h5 font-weight-bold">Heart Rate & HRV</h1>
        <p class="text-caption mt-1" style="color:#4B5563">Cardiovascular fitness & recovery metrics</p>
      </div>
      <v-btn-toggle v-model="range" color="error" variant="outlined" density="compact" rounded="lg">
        <v-btn value="30">30d</v-btn>
        <v-btn value="60">60d</v-btn>
        <v-btn value="90">90d</v-btn>
      </v-btn-toggle>
    </div>

    <!-- ── Summary Cards ─────────────────────────────── -->
    <v-row class="mb-4">
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="#FF6B9D" size="28" class="mb-2">mdi-heart-pulse</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#FF6B9D">{{ healthStore.heartRateToday }}</div>
            <div class="text-caption mt-1" style="color:#64748B">bpm today</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="#FF6B9D" size="28" class="mb-2">mdi-heart-outline</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#FF6B9D">{{ healthStore.heartRateAvg30 }}</div>
            <div class="text-caption mt-1" style="color:#64748B">bpm 30d avg</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="#FFD740" size="28" class="mb-2">mdi-pulse</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#FFD740">{{ healthStore.hrvToday }}</div>
            <div class="text-caption mt-1" style="color:#64748B">ms HRV today</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="glass-card text-center">
          <v-card-text class="pa-4">
            <v-icon color="#FFD740" size="28" class="mb-2">mdi-chart-timeline-variant</v-icon>
            <div class="text-h4 font-weight-bold" style="color:#FFD740">{{ healthStore.hrvAvg30 }}</div>
            <div class="text-caption mt-1" style="color:#64748B">ms HRV 30d avg</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── HR Trend ──────────────────────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-4">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Resting Heart Rate Trend</h3>
            <p class="text-caption" style="color:#4B5563">Lower is generally better for cardiovascular fitness</p>
          </div>
          <v-chip
            :color="healthStore.heartRateTrend < 0 ? 'success' : 'warning'"
            variant="tonal"
            size="small"
          >
            <v-icon start size="14">{{ healthStore.heartRateTrend < 0 ? 'mdi-trending-down' : 'mdi-trending-up' }}</v-icon>
            {{ healthStore.heartRateTrend > 0 ? '+' : '' }}{{ healthStore.heartRateTrend }}% (30d)
          </v-chip>
        </div>
        <apexchart type="line" height="220" :options="hrOpts" :series="hrSeries" />
      </v-card-text>
    </v-card>

    <!-- ── HRV Trend ─────────────────────────────────────── -->
    <v-card class="glass-card mb-4">
      <v-card-text class="pa-5">
        <div class="d-flex align-center justify-space-between mb-1">
          <div>
            <h3 class="text-subtitle-1 font-weight-bold">Heart Rate Variability (HRV)</h3>
            <p class="text-caption" style="color:#4B5563">Higher HRV = better recovery & fitness adaptation</p>
          </div>
          <v-chip
            :color="healthStore.hrvTrend > 0 ? 'success' : 'warning'"
            variant="tonal"
            size="small"
          >
            <v-icon start size="14">{{ healthStore.hrvTrend > 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}</v-icon>
            {{ healthStore.hrvTrend > 0 ? '+' : '' }}{{ healthStore.hrvTrend }}% (30d)
          </v-chip>
        </div>
        <apexchart type="area" height="220" :options="hrvOpts" :series="hrvSeries" />
      </v-card-text>
    </v-card>

    <!-- ── HRV Explainer ─────────────────────────────────── -->
    <v-card class="glass-card">
      <v-card-text class="pa-5">
        <h3 class="text-subtitle-1 font-weight-bold mb-4">
          <v-icon color="primary" class="mr-2">mdi-information-outline</v-icon>
          Understanding Your HRV
        </h3>
        <v-row>
          <v-col v-for="item in hrvZones" :key="item.label" cols="12" sm="6" md="3">
            <div class="hrv-zone" :style="{ borderColor: item.color + '44', background: item.color + '0A' }">
              <div class="d-flex align-center gap-2 mb-2">
                <span class="zone-dot" :style="{ background: item.color }" />
                <span class="text-body-2 font-weight-bold" :style="{ color: item.color }">{{ item.label }}</span>
              </div>
              <p class="text-caption" style="color:#64748B; line-height:1.5">{{ item.desc }}</p>
              <div class="text-caption mt-2 font-weight-medium" style="color:#94A3B8">{{ item.range }}</div>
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
import { lineChartOptions, areaChartOptions } from '@/utils/chartOptions'

const healthStore = useHealthStore()
const range = ref('30')

const slicedHR  = computed(() => healthStore.heartRate.slice(-parseInt(range.value)))
const slicedHRV = computed(() => healthStore.hrv.slice(-parseInt(range.value)))

const hrSeries = computed(() => [{ name: 'Resting HR', data: slicedHR.value.map(d => d.value) }])
const hrOpts   = computed(() => ({
  ...lineChartOptions({ categories: slicedHR.value.map(d => d.date), color: '#FF6B9D', label: 'Heart Rate', unit: 'bpm', strokeWidth: 3 }),
  annotations: {
    yaxis: [
      { y: 60, borderColor: 'rgba(0,230,118,0.3)', strokeDashArray: 4, label: { text: 'Athletic', style: { color:'#00E676', background:'transparent', fontSize:'11px' } } },
      { y: 100, borderColor: 'rgba(255,82,82,0.3)', strokeDashArray: 4, label: { text: 'High', style: { color:'#FF5252', background:'transparent', fontSize:'11px' } } }
    ]
  }
}))

const hrvSeries = computed(() => [{ name: 'HRV (SDNN)', data: slicedHRV.value.map(d => d.value) }])
const hrvOpts   = computed(() => areaChartOptions({
  categories: slicedHRV.value.map(d => d.date),
  colors: ['#FFD740'],
  labels: ['HRV'],
  unit: 'ms'
}))

const hrvZones = [
  { label: 'Low',      color: '#FF5252', range: '< 20 ms',   desc: 'Possible overtraining, poor sleep, or stress. Prioritize rest and recovery.' },
  { label: 'Below Avg',color: '#FF6B9D', range: '20–40 ms',  desc: 'Room to improve. Focus on quality sleep, stress management, and consistent training.' },
  { label: 'Average',  color: '#FFD740', range: '40–60 ms',  desc: 'Healthy range for most adults. Keep up your current routine.' },
  { label: 'Excellent',color: '#00E676', range: '> 60 ms',   desc: 'High cardiovascular fitness. Your body is recovering well and adapting to training.' }
]
</script>

<style scoped>
.hrv-zone {
  border: 1px solid;
  border-radius: 12px;
  padding: 14px;
}
.zone-dot {
  width: 10px; height: 10px; border-radius: 50%;
}
</style>
