<template>
  <v-dialog v-model="dialog" max-width="600" class="data-import-dialog">
    <v-card class="glass-card" style="padding: 0">
      <!-- Header -->
      <div class="import-header">
        <div class="import-header__icon">
          <v-icon size="28" color="primary">mdi-apple</v-icon>
        </div>
        <div>
          <h2 class="text-h6 font-weight-bold">Import Apple Health Data</h2>
          <p class="text-caption mt-1" style="color: #64748B">
            Export from iOS Shortcut → upload JSON here
          </p>
        </div>
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" size="small" @click="dialog = false" />
      </div>

      <v-divider style="opacity: 0.08" />

      <v-card-text class="pa-6">
        <!-- Step tabs -->
        <v-tabs v-model="activeTab" color="primary" class="mb-6">
          <v-tab value="upload">
            <v-icon start size="18">mdi-upload</v-icon>Upload File
          </v-tab>
          <v-tab value="paste">
            <v-icon start size="18">mdi-code-json</v-icon>Paste JSON
          </v-tab>
          <v-tab value="setup">
            <v-icon start size="18">mdi-apple</v-icon>Setup Shortcut
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <!-- ─ Upload Tab ─ -->
          <v-window-item value="upload">
            <div
              class="drop-zone"
              :class="{ 'drop-zone--active': isDragging, 'drop-zone--error': fileError }"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="$refs.fileInput.click()"
            >
              <input
                ref="fileInput"
                type="file"
                accept=".json"
                style="display: none"
                @change="handleFileSelect"
              />
              <v-icon size="48" :color="fileError ? 'error' : 'primary'" class="mb-3" style="opacity:0.7">
                {{ isDragging ? 'mdi-arrow-down-circle' : 'mdi-file-upload-outline' }}
              </v-icon>
              <p v-if="!selectedFile" class="text-body-2" style="color: #94A3B8">
                Drop your <strong style="color:#CBD5E1">health_export.json</strong> here<br/>
                or click to browse
              </p>
              <p v-else class="text-body-2" style="color: #00E676">
                <v-icon color="success" size="20" class="mr-1">mdi-check-circle</v-icon>
                {{ selectedFile.name }}
              </p>
              <p v-if="fileError" class="text-caption mt-2" style="color: #FF5252">
                {{ fileError }}
              </p>
            </div>
          </v-window-item>

          <!-- ─ Paste Tab ─ -->
          <v-window-item value="paste">
            <v-textarea
              v-model="pastedJSON"
              label="Paste your JSON here"
              placeholder='{"stepCount": [...], "sleepAnalysis": [...]}'
              rows="10"
              font-family="monospace"
              class="json-textarea"
              :error-messages="parseError"
            />
          </v-window-item>

          <!-- ─ Setup Shortcut Tab ─ -->
          <v-window-item value="setup">
            <div class="setup-steps">
              <div v-for="(step, i) in shortcutSteps" :key="i" class="setup-step">
                <div class="setup-step__number">{{ i + 1 }}</div>
                <div class="setup-step__content">
                  <p class="text-body-2 font-weight-medium" style="color: #E2E8F0">{{ step.title }}</p>
                  <p class="text-caption mt-1" style="color: #64748B">{{ step.desc }}</p>
                  <v-chip
                    v-if="step.code"
                    size="x-small"
                    variant="outlined"
                    color="secondary"
                    class="mt-2 font-weight-medium"
                    style="font-family: monospace"
                  >
                    {{ step.code }}
                  </v-chip>
                </div>
              </div>

              <v-alert type="info" variant="tonal" density="compact" class="mt-4" rounded="lg">
                <strong>Pro tip:</strong> Run the Shortcut monthly to keep your data fresh.
                Your data is stored locally — never sent anywhere except to Claude AI when you ask.
              </v-alert>
            </div>
          </v-window-item>
        </v-window>
      </v-card-text>

      <v-divider style="opacity: 0.08" />

      <!-- Actions -->
      <v-card-actions class="pa-4">
        <v-btn
          variant="text"
          color="error"
          size="small"
          @click="resetToDemo"
        >
          Reset to Demo Data
        </v-btn>
        <v-spacer />
        <v-btn variant="outlined" @click="dialog = false">Cancel</v-btn>
        <v-btn
          v-if="activeTab !== 'setup'"
          color="primary"
          variant="flat"
          :disabled="!canImport"
          :loading="importing"
          @click="doImport"
        >
          <v-icon start>mdi-import</v-icon>
          Import Data
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHealthStore } from '@/stores/healthStore'

const dialog = defineModel({ default: false })
const healthStore = useHealthStore()

const activeTab  = ref('upload')
const isDragging = ref(false)
const selectedFile = ref(null)
const fileContent  = ref(null)
const fileError    = ref('')
const pastedJSON   = ref('')
const parseError   = ref('')
const importing    = ref(false)

const canImport = computed(() => {
  if (activeTab.value === 'upload') return !!fileContent.value
  if (activeTab.value === 'paste') return pastedJSON.value.trim().length > 10
  return false
})

async function handleFileSelect(e) {
  const file = e.target.files[0]
  if (!file) return
  await readFile(file)
}

async function handleDrop(e) {
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (!file) return
  await readFile(file)
}

async function readFile(file) {
  fileError.value = ''
  if (!file.name.endsWith('.json')) {
    fileError.value = 'Please select a .json file'
    return
  }
  const text = await file.text()
  try {
    JSON.parse(text)
    selectedFile.value = file
    fileContent.value  = text
  } catch {
    fileError.value = 'Invalid JSON — make sure the file is a valid JSON export'
  }
}

async function doImport() {
  importing.value = true
  try {
    const raw = activeTab.value === 'upload' ? fileContent.value : pastedJSON.value
    const json = JSON.parse(raw)
    healthStore.importData(json)
    dialog.value = false
  } catch (e) {
    parseError.value = 'Could not parse JSON: ' + e.message
  } finally {
    importing.value = false
  }
}

function resetToDemo() {
  healthStore.initDemo()
  dialog.value = false
}

const shortcutSteps = [
  {
    title: 'Open the Shortcuts app on your iPhone',
    desc: 'Go to "All Shortcuts" and tap the + button to create a new shortcut.'
  },
  {
    title: 'Add "Find Health Samples" actions',
    desc: 'Search for "Health" and add one action per metric: Steps, Active Calories, Exercise Minutes, Resting Heart Rate, HRV, Sleep, Body Weight, Body Fat %.'
  },
  {
    title: 'Set each action to summarize by Day',
    desc: 'In each Health action, set "Include" → "All Data" and "Sort by" → "Newest First", date range "Last 90 Days".'
  },
  {
    title: 'Build the JSON dictionary',
    desc: 'Add a "Dictionary" action and map each metric\'s output to the correct key name.',
    code: 'stepCount, heartRate, sleepAnalysis, bodyMass...'
  },
  {
    title: 'Save as JSON and export',
    desc: 'Add "Get Text from Dictionary" → format as JSON → Save to Files as "health_export.json" in iCloud Drive.'
  },
  {
    title: 'Upload the file here',
    desc: 'Open the saved JSON from Files app, share it to your computer, then drag & drop it on the Upload tab above.'
  }
]
</script>

<style scoped>
.import-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
}
.import-header__icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, rgba(124,77,255,0.2), rgba(0,229,255,0.1));
  border-radius: 12px;
  border: 1px solid rgba(124,77,255,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.drop-zone {
  border: 2px dashed rgba(124, 77, 255, 0.3);
  border-radius: 16px;
  padding: 40px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(124, 77, 255, 0.04);
}
.drop-zone:hover, .drop-zone--active {
  border-color: rgba(124, 77, 255, 0.7);
  background: rgba(124, 77, 255, 0.1);
}
.drop-zone--error {
  border-color: rgba(255, 82, 82, 0.5);
  background: rgba(255, 82, 82, 0.05);
}

.json-textarea :deep(textarea) {
  font-family: 'JetBrains Mono', 'Fira Code', monospace !important;
  font-size: 12px !important;
}

.setup-steps {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setup-step {
  display: flex;
  gap: 14px;
}

.setup-step__number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7C4DFF, #00E5FF);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  flex-shrink: 0;
}

.setup-step__content {
  flex: 1;
}
</style>
