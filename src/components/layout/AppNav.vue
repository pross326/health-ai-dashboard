<template>
  <!-- ── Desktop Navigation Rail ─────────────────────────────── -->
  <v-navigation-drawer
    v-if="!mobile"
    permanent
    :rail="rail"
    class="app-nav"
    width="220"
    rail-width="68"
  >
    <!-- Logo -->
    <div class="nav-logo" :class="{ 'nav-logo--rail': rail }">
      <div class="logo-icon">
        <v-icon color="primary" size="24">mdi-heart-pulse</v-icon>
      </div>
      <transition name="fade">
        <div v-if="!rail" class="logo-text">
          <span class="gradient-text font-weight-bold" style="font-size:1.05rem">HealthAI</span>
          <span class="text-caption" style="color:#4B5563;line-height:1">Dashboard</span>
        </div>
      </transition>
    </div>

    <v-divider class="nav-divider" />

    <!-- Nav Items -->
    <v-list nav density="compact" class="nav-list" color="primary">
      <v-list-item
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        :active="$route.path === item.to"
        active-class="nav-item-active"
        class="nav-item"
        rounded="lg"
      >
        <template #title>
          <span v-if="!rail" class="nav-label">{{ item.title }}</span>
        </template>
        <template #append>
          <v-badge
            v-if="item.badge && !rail"
            :content="item.badge"
            color="primary"
            inline
          />
        </template>
      </v-list-item>
    </v-list>

    <template #append>
      <v-divider class="nav-divider" />
      <div class="nav-footer">
        <!-- Demo badge -->
        <v-chip
          v-if="healthStore.isUsingDemo && !rail"
          color="warning"
          size="x-small"
          class="mb-3 mx-3"
          prepend-icon="mdi-flask"
          label
        >
          Demo Data
        </v-chip>

        <!-- Data Import -->
        <v-list-item
          to="/settings"
          prepend-icon="mdi-cog"
          title="Settings"
          class="nav-item"
          rounded="lg"
        >
          <template #title>
            <span v-if="!rail" class="nav-label">Settings</span>
          </template>
        </v-list-item>

        <!-- Collapse toggle -->
        <v-btn
          :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
          variant="text"
          size="small"
          class="collapse-btn"
          @click="rail = !rail"
        />
      </div>
    </template>
  </v-navigation-drawer>

  <!-- ── Mobile Top App Bar ──────────────────────────────────── -->
  <v-app-bar v-if="mobile" class="mobile-app-bar" elevation="0">
    <v-app-bar-title>
      <span class="gradient-text font-weight-bold">HealthAI</span>
    </v-app-bar-title>
    <template #append>
      <v-chip
        v-if="healthStore.isUsingDemo"
        color="warning"
        size="x-small"
        class="mr-2"
        label
      >
        Demo
      </v-chip>
      <v-btn icon="mdi-import" to="/settings" variant="text" />
    </template>
  </v-app-bar>

  <!-- ── Mobile Bottom Navigation ───────────────────────────── -->
  <v-bottom-navigation
    v-if="mobile"
    :model-value="currentNavIndex"
    class="mobile-bottom-nav"
    color="primary"
    grow
  >
    <v-btn
      v-for="item in mobileNavItems"
      :key="item.to"
      :to="item.to"
      :value="item.to"
    >
      <v-icon>{{ item.icon }}</v-icon>
      <span class="text-caption">{{ item.short }}</span>
    </v-btn>
  </v-bottom-navigation>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useHealthStore } from '@/stores/healthStore'

const route = useRoute()
const { mobile } = useDisplay()
const healthStore = useHealthStore()
const rail = ref(false)

const navItems = [
  { to: '/',        icon: 'mdi-view-dashboard-outline', title: 'Dashboard' },
  { to: '/activity',icon: 'mdi-run',                   title: 'Activity'  },
  { to: '/sleep',   icon: 'mdi-sleep',                 title: 'Sleep'     },
  { to: '/heart',   icon: 'mdi-heart-pulse',           title: 'Heart Rate'},
  { to: '/body',    icon: 'mdi-scale-bathroom',        title: 'Body'      },
  { to: '/ai',      icon: 'mdi-brain',                 title: 'AI Insights', badge: '✨' }
]

const mobileNavItems = [
  { to: '/',        icon: 'mdi-view-dashboard-outline', short: 'Home'     },
  { to: '/activity',icon: 'mdi-run',                   short: 'Activity'  },
  { to: '/sleep',   icon: 'mdi-sleep',                 short: 'Sleep'     },
  { to: '/heart',   icon: 'mdi-heart-pulse',           short: 'Heart'     },
  { to: '/ai',      icon: 'mdi-brain',                 short: 'AI'        }
]

const currentNavIndex = computed(() => route.path)
</script>

<style scoped>
/* ── Desktop Nav ─────────────────────────────────────────────── */
.app-nav {
  background: rgba(17, 24, 39, 0.98) !important;
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 14px 14px;
}
.nav-logo--rail {
  padding: 18px 14px 14px;
  justify-content: center;
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, rgba(124, 77, 255, 0.25), rgba(0, 229, 255, 0.15));
  border-radius: 10px;
  border: 1px solid rgba(124, 77, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.nav-divider {
  opacity: 0.08 !important;
  margin: 4px 0;
}

.nav-list {
  padding: 8px;
}

.nav-item {
  margin-bottom: 2px;
  min-height: 42px !important;
}

.nav-item:deep(.v-list-item__prepend .v-icon) {
  opacity: 0.55;
  transition: opacity 0.2s, color 0.2s;
}

.nav-item-active :deep(.v-list-item__prepend .v-icon),
.nav-item:hover :deep(.v-list-item__prepend .v-icon) {
  opacity: 1;
}

.nav-item-active {
  background: linear-gradient(135deg, rgba(124, 77, 255, 0.2), rgba(0, 229, 255, 0.08)) !important;
  border: 1px solid rgba(124, 77, 255, 0.2);
}

.nav-label {
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.nav-footer {
  padding-bottom: 12px;
}

.collapse-btn {
  width: 100%;
  border-radius: 0 !important;
  color: #4B5563 !important;
  margin-top: 4px;
}
.collapse-btn:hover {
  color: #CBD5E1 !important;
}

/* ── Mobile ────────────────────────────────────────────────────── */
.mobile-app-bar {
  background: rgba(17, 24, 39, 0.97) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.mobile-bottom-nav {
  background: rgba(17, 24, 39, 0.98) !important;
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
  height: 64px !important;
}
.mobile-bottom-nav :deep(.v-btn) {
  font-size: 10px;
}

/* ── Transition ────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
