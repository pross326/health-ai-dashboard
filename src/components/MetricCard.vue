<template>
  <v-card
    class="metric-card glass-card glass-card-hover"
    :style="accentStyle"
    @click="$emit('click')"
  >
    <div class="metric-card__inner">
      <!-- Icon + Label Row -->
      <div class="metric-card__header">
        <div class="metric-card__icon" :style="{ background: iconBg }">
          <v-icon :color="color" size="20">{{ icon }}</v-icon>
        </div>
        <span class="metric-label">{{ label }}</span>
        <v-spacer />
        <span v-if="trendValue !== undefined" :class="trendClass" class="trend-badge">
          <v-icon size="14" :color="trendColor">{{ trendIcon }}</v-icon>
          {{ Math.abs(trendValue) }}%
        </span>
      </div>

      <!-- Main Value -->
      <div class="metric-card__value mt-3">
        <span class="metric-value" :style="{ color: valueColor }">
          {{ formatValue(numericValue) }}
        </span>
        <span class="metric-unit ml-1">{{ unit }}</span>
      </div>

      <!-- Subtitle -->
      <div v-if="subtitle" class="metric-card__sub mt-1">
        <span class="text-caption" style="color: #64748B">{{ subtitle }}</span>
      </div>

      <!-- Sparkline mini chart -->
      <div v-if="sparkData && sparkData.length > 1" class="metric-card__spark">
        <apexchart
          type="line"
          height="48"
          :options="sparkOptions"
          :series="[{ data: sparkData }]"
        />
      </div>
    </div>

    <!-- Bottom accent bar -->
    <div class="metric-card__bar" :style="{ background: color }" />
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import { sparklineOptions } from '@/utils/chartOptions'

const props = defineProps({
  label:      { type: String,  required: true },
  value:      { type: [Number, String], default: 0 },
  unit:       { type: String,  default: '' },
  icon:       { type: String,  default: 'mdi-chart-line' },
  color:      { type: String,  default: '#7C4DFF' },
  trendValue: { type: Number,  default: undefined },
  subtitle:   { type: String,  default: '' },
  sparkData:  { type: Array,   default: null },
  format:     { type: String,  default: 'int' } // 'int' | 'float' | 'string'
})

defineEmits(['click'])

const numericValue = computed(() =>
  typeof props.value === 'number' ? props.value : parseFloat(props.value) || 0
)

const formatValue = (v) => {
  if (props.format === 'float') return parseFloat(v.toFixed(1)).toLocaleString()
  if (props.format === 'string') return props.value
  return Math.round(v).toLocaleString()
}

const iconBg = computed(() => `${props.color}22`)
const valueColor = computed(() => props.color)

const accentStyle = computed(() => ({
  '--card-accent': props.color
}))

const trendClass = computed(() => {
  if (props.trendValue === undefined) return ''
  // For heart rate, lower is better — invert
  const isGoodWhenLower = props.label.toLowerCase().includes('heart rate')
  const positive = isGoodWhenLower ? props.trendValue < 0 : props.trendValue > 0
  return positive ? 'trend-up' : props.trendValue === 0 ? 'trend-neutral' : 'trend-down'
})

const trendColor = computed(() => {
  const isGoodWhenLower = props.label.toLowerCase().includes('heart rate')
  const positive = isGoodWhenLower ? props.trendValue < 0 : props.trendValue > 0
  return positive ? '#00E676' : props.trendValue === 0 ? '#90A4AE' : '#FF5252'
})

const trendIcon = computed(() => {
  if (props.trendValue === undefined || props.trendValue === 0) return 'mdi-minus'
  return props.trendValue > 0 ? 'mdi-trending-up' : 'mdi-trending-down'
})

const sparkOptions = computed(() => ({
  ...sparklineOptions({ color: props.color }),
  chart: {
    ...sparklineOptions({ color: props.color }).chart,
    sparkline: { enabled: true }
  }
}))
</script>

<style scoped>
.metric-card {
  position: relative;
  overflow: hidden;
  cursor: default;
}

.metric-card__inner {
  padding: 18px 18px 12px;
}

.metric-card__header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.metric-card__icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-label {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #64748B;
}

.trend-badge {
  font-size: 0.72rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 2px;
}

.metric-card__value {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.metric-unit {
  font-size: 0.85rem;
  font-weight: 500;
  color: #64748B;
  align-self: flex-end;
  margin-bottom: 4px;
}

.metric-card__sub {
  min-height: 16px;
}

.metric-card__spark {
  margin: 4px -4px -4px;
  opacity: 0.8;
}

.metric-card__bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  opacity: 0.6;
}
</style>
