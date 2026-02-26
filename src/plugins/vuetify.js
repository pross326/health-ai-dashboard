import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

const healthDarkTheme = {
  dark: true,
  colors: {
    background:        '#0A0E1A',
    surface:           '#111827',
    'surface-variant': '#1C2537',
    'surface-bright':  '#1E2A3A',
    primary:           '#7C4DFF',
    'primary-darken-1':'#5E35B1',
    secondary:         '#00E5FF',
    'secondary-darken-1': '#00B2CC',
    error:             '#FF5252',
    info:              '#40C4FF',
    success:           '#00E676',
    warning:           '#FFD740',
    'on-background':   '#E8EAF6',
    'on-surface':      '#CBD5E1',
    'on-primary':      '#FFFFFF',
    'on-secondary':    '#001A1F',
  }
}

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi }
  },
  theme: {
    defaultTheme: 'healthDarkTheme',
    themes: { healthDarkTheme }
  },
  defaults: {
    VCard: {
      rounded: 'xl',
      elevation: 0
    },
    VBtn: {
      rounded: 'lg'
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable'
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable'
    }
  }
})
