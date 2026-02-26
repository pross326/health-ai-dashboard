import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const claudeApiKey = ref('')
  const userName = ref('Paul')
  const weightUnit = ref('lbs')  // 'lbs' | 'kg'
  const heightUnit = ref('ft')   // 'ft' | 'cm'
  const hasSeenWelcome = ref(false)

  function setApiKey(key) {
    claudeApiKey.value = key
  }

  function setUserName(name) {
    userName.value = name
  }

  return {
    claudeApiKey,
    userName,
    weightUnit,
    heightUnit,
    hasSeenWelcome,
    setApiKey,
    setUserName
  }
}, {
  persist: true
})
