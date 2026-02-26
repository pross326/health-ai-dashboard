import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import VueApexCharts from 'vue3-apexcharts'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { useHealthStore } from './stores/healthStore'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(vuetify)
app.use(VueApexCharts)

app.mount('#app')

// Initialize demo data if nothing is stored
const healthStore = useHealthStore()
if (!healthStore.rawData) {
  healthStore.initDemo()
}
