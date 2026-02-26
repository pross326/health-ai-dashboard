import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { generateSampleData } from '@/utils/sampleData'

export const useHealthStore = defineStore('health', () => {
  // Raw imported data (matches iOS Shortcut JSON schema)
  const rawData = ref(null)
  const lastImported = ref(null)
  const isUsingDemo = ref(true)

  // Initialize with demo data
  function initDemo() {
    rawData.value = generateSampleData()
    isUsingDemo.value = true
    lastImported.value = dayjs().toISOString()
  }

  // Import user's real data from iOS Shortcut JSON
  function importData(jsonData) {
    rawData.value = jsonData.metrics || jsonData
    isUsingDemo.value = false
    lastImported.value = dayjs().toISOString()
  }

  // ─── Computed: Steps ────────────────────────────────────────────────
  const steps = computed(() => rawData.value?.stepCount ?? [])
  const stepsLast30 = computed(() => steps.value.slice(-30))
  const stepsAvg30 = computed(() => {
    const d = stepsLast30.value
    return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
  })
  const stepsTrend = computed(() => {
    const all = steps.value
    if (all.length < 60) return 0
    const prev = all.slice(-60, -30).reduce((s, i) => s + i.value, 0) / 30
    const curr = all.slice(-30).reduce((s, i) => s + i.value, 0) / 30
    return prev ? Math.round(((curr - prev) / prev) * 100) : 0
  })
  const stepsToday = computed(() => steps.value.at(-1)?.value ?? 0)

  // ─── Computed: Calories ──────────────────────────────────────────────
  const calories = computed(() => rawData.value?.activeEnergyBurned ?? [])
  const caloriesLast30 = computed(() => calories.value.slice(-30))
  const caloriesAvg30 = computed(() => {
    const d = caloriesLast30.value
    return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
  })
  const caloriesLast7 = computed(() => calories.value.slice(-7))
  const caloriesToday = computed(() => calories.value.at(-1)?.value ?? 0)

  // ─── Computed: Exercise ──────────────────────────────────────────────
  const exercise = computed(() => rawData.value?.appleExerciseTime ?? [])
  const exerciseLast30 = computed(() => exercise.value.slice(-30))
  const exerciseAvg30 = computed(() => {
    const d = exerciseLast30.value
    return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
  })
  const exerciseToday = computed(() => exercise.value.at(-1)?.value ?? 0)

  // ─── Computed: Sleep ─────────────────────────────────────────────────
  const sleep = computed(() => rawData.value?.sleepAnalysis ?? [])
  const sleepLast30 = computed(() => sleep.value.slice(-30))
  const sleepAvg30 = computed(() => {
    const d = sleepLast30.value
    return d.length
      ? parseFloat((d.reduce((s, i) => s + i.duration, 0) / d.length).toFixed(1))
      : 0
  })
  const sleepLast7 = computed(() => sleep.value.slice(-7))
  const sleepTrend = computed(() => {
    const all = sleep.value
    if (all.length < 60) return 0
    const prev = all.slice(-60, -30).reduce((s, i) => s + i.duration, 0) / 30
    const curr = all.slice(-30).reduce((s, i) => s + i.duration, 0) / 30
    return prev ? parseFloat(((curr - prev) / prev * 100).toFixed(1)) : 0
  })
  const sleepLastNight = computed(() => sleep.value.at(-1)?.duration ?? 0)

  // ─── Computed: Heart Rate ────────────────────────────────────────────
  const heartRate = computed(() => rawData.value?.heartRate ?? [])
  const heartRateLast30 = computed(() => heartRate.value.slice(-30))
  const heartRateAvg30 = computed(() => {
    const d = heartRateLast30.value
    return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
  })
  const heartRateTrend = computed(() => {
    const all = heartRate.value
    if (all.length < 60) return 0
    const prev = all.slice(-60, -30).reduce((s, i) => s + i.value, 0) / 30
    const curr = all.slice(-30).reduce((s, i) => s + i.value, 0) / 30
    return prev ? Math.round(((curr - prev) / prev) * 100) : 0
  })
  const heartRateToday = computed(() => heartRate.value.at(-1)?.value ?? 0)

  // ─── Computed: HRV ───────────────────────────────────────────────────
  const hrv = computed(() => rawData.value?.heartRateVariabilitySDNN ?? [])
  const hrvLast30 = computed(() => hrv.value.slice(-30))
  const hrvAvg30 = computed(() => {
    const d = hrvLast30.value
    return d.length ? Math.round(d.reduce((s, i) => s + i.value, 0) / d.length) : 0
  })
  const hrvTrend = computed(() => {
    const all = hrv.value
    if (all.length < 60) return 0
    const prev = all.slice(-60, -30).reduce((s, i) => s + i.value, 0) / 30
    const curr = all.slice(-30).reduce((s, i) => s + i.value, 0) / 30
    return prev ? Math.round(((curr - prev) / prev) * 100) : 0
  })
  const hrvToday = computed(() => hrv.value.at(-1)?.value ?? 0)

  // ─── Computed: Weight ────────────────────────────────────────────────
  const weight = computed(() => rawData.value?.bodyMass ?? [])
  const weightLast30 = computed(() => weight.value.slice(-30))
  const weightLatest = computed(() => weight.value.at(-1)?.value ?? 0)
  const weightChange30 = computed(() => {
    const w = weight.value
    if (w.length < 2) return 0
    const start = w.slice(-30)[0]?.value
    const end = w.at(-1)?.value
    return start && end ? parseFloat((end - start).toFixed(1)) : 0
  })

  // ─── Computed: Body Fat ──────────────────────────────────────────────
  const bodyFat = computed(() => rawData.value?.bodyFatPercentage ?? [])
  const bodyFatLatest = computed(() => bodyFat.value.at(-1)?.value ?? 0)

  // ─── Summary for AI ──────────────────────────────────────────────────
  const summaryForAI = computed(() => {
    const trend = (v) => v > 0 ? `up ${v}%` : v < 0 ? `down ${Math.abs(v)}%` : 'stable'
    return {
      period: '30-day summary',
      steps: {
        avg: stepsAvg30.value,
        trend: trend(stepsTrend.value),
        today: stepsToday.value
      },
      sleep: {
        avgHours: sleepAvg30.value,
        trend: trend(sleepTrend.value),
        lastNight: sleepLastNight.value,
        avgRem: parseFloat((sleepLast30.value.reduce((s, i) => s + (i.rem || 0), 0) / Math.max(sleepLast30.value.length, 1)).toFixed(1)),
        avgDeep: parseFloat((sleepLast30.value.reduce((s, i) => s + (i.deep || 0), 0) / Math.max(sleepLast30.value.length, 1)).toFixed(1))
      },
      heartRate: {
        restingAvg: heartRateAvg30.value,
        trend: trend(heartRateTrend.value),
        latest: heartRateToday.value
      },
      hrv: {
        avg: hrvAvg30.value,
        trend: trend(hrvTrend.value),
        latest: hrvToday.value
      },
      weight: {
        current: weightLatest.value,
        change30Days: weightChange30.value,
        unit: 'lbs'
      },
      bodyFat: {
        current: bodyFatLatest.value
      },
      activeCalories: {
        avg: caloriesAvg30.value,
        today: caloriesToday.value
      },
      exerciseMinutes: {
        avg: exerciseAvg30.value,
        today: exerciseToday.value
      }
    }
  })

  return {
    rawData, lastImported, isUsingDemo,
    initDemo, importData,
    steps, stepsLast30, stepsAvg30, stepsTrend, stepsToday,
    calories, caloriesLast30, caloriesLast7, caloriesAvg30, caloriesToday,
    exercise, exerciseLast30, exerciseAvg30, exerciseToday,
    sleep, sleepLast30, sleepLast7, sleepAvg30, sleepTrend, sleepLastNight,
    heartRate, heartRateLast30, heartRateAvg30, heartRateTrend, heartRateToday,
    hrv, hrvLast30, hrvAvg30, hrvTrend, hrvToday,
    weight, weightLast30, weightLatest, weightChange30,
    bodyFat, bodyFatLatest,
    summaryForAI
  }
}, {
  persist: true
})
