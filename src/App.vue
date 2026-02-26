<template>
  <v-app>
    <AppNav />
    <v-main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </v-main>
  </v-app>
</template>

<script setup>
import AppNav from '@/components/layout/AppNav.vue'
</script>

<style>
/* ── Global Reset & Base ─────────────────────────────── */
* {
  font-family: 'Inter', sans-serif;
}

:root {
  --color-bg:        #0A0E1A;
  --color-surface:   #111827;
  --color-card:      #1C2537;
  --color-primary:   #7C4DFF;
  --color-secondary: #00E5FF;
  --color-success:   #00E676;
  --color-warning:   #FFD740;
  --color-error:     #FF5252;
  --glow-primary: 0 0 30px rgba(124, 77, 255, 0.15);
  --glow-secondary: 0 0 30px rgba(0, 229, 255, 0.12);
}

html, body {
  background: var(--color-bg) !important;
  overflow-x: hidden;
}

.app-main {
  background: var(--color-bg);
  min-height: 100vh;
}

/* ── Glass Card Style ────────────────────────────────── */
.glass-card {
  background: rgba(28, 37, 55, 0.8) !important;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.07) !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3) !important;
}

.glass-card-hover {
  transition: transform 0.2s ease, box-shadow 0.2s ease !important;
}
.glass-card-hover:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4) !important;
}

/* ── Gradient Text ────────────────────────────────────── */
.gradient-text {
  background: linear-gradient(135deg, #7C4DFF, #00E5FF);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* ── Metric Value Display ─────────────────────────────── */
.metric-value {
  font-size: 2.2rem;
  font-weight: 700;
  line-height: 1.1;
}

.metric-label {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.6;
}

/* ── Page Layout ─────────────────────────────────────── */
.page-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

@media (max-width: 600px) {
  .page-container {
    padding: 16px;
  }
}

/* ── Page Transition ─────────────────────────────────── */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.page-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── Trend Badge ─────────────────────────────────────── */
.trend-up   { color: #00E676; }
.trend-down { color: #FF5252; }
.trend-neutral { color: #90A4AE; }

/* ── Scrollbar ───────────────────────────────────────── */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(124, 77, 255, 0.4); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: rgba(124, 77, 255, 0.7); }

/* ── ApexCharts Dark Overrides ───────────────────────── */
.apexcharts-tooltip {
  background: #1C2537 !important;
  border: 1px solid rgba(255,255,255,0.08) !important;
  border-radius: 12px !important;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4) !important;
}
.apexcharts-tooltip-title {
  background: rgba(124, 77, 255, 0.2) !important;
  border-bottom: 1px solid rgba(255,255,255,0.08) !important;
}
.apexcharts-xaxistooltip {
  background: #1C2537 !important;
  border-color: rgba(255,255,255,0.08) !important;
}
</style>
