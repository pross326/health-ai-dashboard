import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard', icon: 'mdi-view-dashboard' }
  },
  {
    path: '/activity',
    name: 'activity',
    component: () => import('@/views/ActivityView.vue'),
    meta: { title: 'Activity', icon: 'mdi-run' }
  },
  {
    path: '/sleep',
    name: 'sleep',
    component: () => import('@/views/SleepView.vue'),
    meta: { title: 'Sleep', icon: 'mdi-sleep' }
  },
  {
    path: '/heart',
    name: 'heart',
    component: () => import('@/views/HeartRateView.vue'),
    meta: { title: 'Heart Rate', icon: 'mdi-heart-pulse' }
  },
  {
    path: '/body',
    name: 'body',
    component: () => import('@/views/BodyMetricsView.vue'),
    meta: { title: 'Body Metrics', icon: 'mdi-scale-bathroom' }
  },
  {
    path: '/ai',
    name: 'ai',
    component: () => import('@/views/AIInsightsView.vue'),
    meta: { title: 'AI Insights', icon: 'mdi-brain' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: 'Settings', icon: 'mdi-cog' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.afterEach((to) => {
  document.title = `${to.meta.title || 'HealthAI'} — HealthAI Dashboard`
})

export default router
