/**
 * Reusable ApexCharts option builders for the Health Dashboard.
 * All charts share a consistent dark theme with the purple/cyan palette.
 */

const BASE_CHART = {
  background: 'transparent',
  foreColor: '#CBD5E1',
  fontFamily: 'Inter, sans-serif',
  toolbar: { show: false },
  zoom: { enabled: false },
  animations: {
    enabled: true,
    easing: 'easeinout',
    speed: 600
  }
}

const BASE_GRID = {
  borderColor: 'rgba(255,255,255,0.06)',
  strokeDashArray: 4,
  xaxis: { lines: { show: false } },
  yaxis: { lines: { show: true } },
  padding: { top: 0, right: 10, bottom: 0, left: 10 }
}

const BASE_TOOLTIP = {
  theme: 'dark',
  style: { fontSize: '13px', fontFamily: 'Inter' }
}

const BASE_LEGEND = {
  show: true,
  position: 'top',
  horizontalAlign: 'right',
  fontSize: '12px',
  labels: { colors: '#CBD5E1' }
}

/** Format dates for X-axis (e.g. "Jan 15") */
function dateFormatter(dateStr) {
  const d = new Date(dateStr)
  return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`
}

// ── BAR CHART (steps, calories, exercise) ──────────────────────────────
export function barChartOptions({
  categories, color = '#7C4DFF', label = 'Value', unit = ''
}) {
  return {
    chart: { ...BASE_CHART, type: 'bar' },
    plotOptions: {
      bar: {
        borderRadius: 5,
        columnWidth: '65%',
        distributed: false
      }
    },
    dataLabels: { enabled: false },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.4,
        gradientToColors: [color + '60'],
        stops: [0, 100]
      }
    },
    colors: [color],
    xaxis: {
      categories,
      tickAmount: 8,
      labels: {
        formatter: dateFormatter,
        style: { fontSize: '11px', colors: '#64748B' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { fontSize: '11px', colors: '#64748B' },
        formatter: v => unit ? `${Math.round(v).toLocaleString()}${unit}` : Math.round(v).toLocaleString()
      }
    },
    grid: BASE_GRID,
    tooltip: {
      ...BASE_TOOLTIP,
      y: {
        title: { formatter: () => label },
        formatter: v => unit ? `${Math.round(v).toLocaleString()} ${unit}` : Math.round(v).toLocaleString()
      },
      x: { formatter: dateFormatter }
    }
  }
}

// ── LINE CHART (HR, HRV, weight trend) ─────────────────────────────────
export function lineChartOptions({
  categories, color = '#00E5FF', label = 'Value', unit = '', strokeWidth = 3
}) {
  return {
    chart: { ...BASE_CHART, type: 'line' },
    stroke: {
      curve: 'smooth',
      width: strokeWidth
    },
    markers: {
      size: 0,
      hover: { size: 5, sizeOffset: 2 }
    },
    dataLabels: { enabled: false },
    colors: [color],
    fill: { type: 'solid', opacity: 0 },
    xaxis: {
      categories,
      tickAmount: 8,
      labels: {
        formatter: dateFormatter,
        style: { fontSize: '11px', colors: '#64748B' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { fontSize: '11px', colors: '#64748B' },
        formatter: v => unit ? `${parseFloat(v.toFixed(1))} ${unit}` : parseFloat(v.toFixed(1))
      }
    },
    grid: BASE_GRID,
    tooltip: {
      ...BASE_TOOLTIP,
      y: {
        title: { formatter: () => label },
        formatter: v => unit ? `${parseFloat(v.toFixed(1))} ${unit}` : parseFloat(v.toFixed(1))
      },
      x: { formatter: dateFormatter }
    }
  }
}

// ── AREA CHART (sleep, multi-line with fill) ───────────────────────────
export function areaChartOptions({
  categories, colors = ['#7C4DFF', '#00E5FF', '#00E676'],
  labels = [], unit = '', strokeWidth = 2
}) {
  return {
    chart: { ...BASE_CHART, type: 'area', stacked: false },
    stroke: { curve: 'smooth', width: strokeWidth },
    markers: { size: 0, hover: { size: 4 } },
    dataLabels: { enabled: false },
    colors,
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        shadeIntensity: 0.4,
        opacityFrom: 0.4,
        opacityTo: 0.05,
        stops: [0, 90]
      }
    },
    xaxis: {
      categories,
      tickAmount: 8,
      labels: {
        formatter: dateFormatter,
        style: { fontSize: '11px', colors: '#64748B' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { fontSize: '11px', colors: '#64748B' },
        formatter: v => unit ? `${parseFloat(v.toFixed(1))} ${unit}` : parseFloat(v.toFixed(1))
      }
    },
    grid: BASE_GRID,
    legend: BASE_LEGEND,
    tooltip: {
      ...BASE_TOOLTIP,
      y: {
        formatter: v => unit ? `${parseFloat(v.toFixed(1))} ${unit}` : parseFloat(v.toFixed(1))
      },
      x: { formatter: dateFormatter }
    }
  }
}

// ── STACKED AREA (sleep stages) ────────────────────────────────────────
export function stackedBarOptions({ categories, colors, unit = 'hr' }) {
  return {
    chart: { ...BASE_CHART, type: 'bar', stacked: true },
    plotOptions: {
      bar: { borderRadius: 4, columnWidth: '70%' }
    },
    dataLabels: { enabled: false },
    colors,
    fill: { opacity: 0.9 },
    xaxis: {
      categories,
      tickAmount: 7,
      labels: {
        formatter: dateFormatter,
        style: { fontSize: '11px', colors: '#64748B' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { fontSize: '11px', colors: '#64748B' },
        formatter: v => `${parseFloat(v.toFixed(1))} ${unit}`
      }
    },
    grid: BASE_GRID,
    legend: { ...BASE_LEGEND, position: 'top' },
    tooltip: {
      ...BASE_TOOLTIP,
      y: { formatter: v => `${parseFloat(v.toFixed(1))} ${unit}` },
      x: { formatter: dateFormatter }
    }
  }
}

// ── RADIAL (goal ring) ─────────────────────────────────────────────────
export function radialOptions({ label, color = '#7C4DFF' }) {
  return {
    chart: { ...BASE_CHART, type: 'radialBar' },
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 135,
        hollow: { size: '65%', background: 'transparent' },
        track: {
          background: 'rgba(255,255,255,0.06)',
          strokeWidth: '100%',
        },
        dataLabels: {
          name: {
            show: true,
            color: '#94A3B8',
            fontSize: '12px',
            fontWeight: 400,
            offsetY: 18
          },
          value: {
            show: true,
            color: '#E8EAF6',
            fontSize: '22px',
            fontWeight: 700,
            offsetY: -14,
            formatter: v => `${Math.round(v)}%`
          }
        }
      }
    },
    colors: [color],
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        gradientToColors: ['#00E5FF'],
        stops: [0, 100]
      }
    },
    labels: [label],
    stroke: { lineCap: 'round' }
  }
}

// ── SPARKLINE (mini trend line for cards) ─────────────────────────────
export function sparklineOptions({ color = '#7C4DFF' }) {
  return {
    chart: {
      type: 'line',
      sparkline: { enabled: true },
      background: 'transparent',
      animations: { enabled: true, speed: 400 }
    },
    stroke: { curve: 'smooth', width: 2 },
    colors: [color],
    tooltip: { enabled: false }
  }
}
