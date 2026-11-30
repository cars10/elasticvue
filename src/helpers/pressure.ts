import type { DiskWatermarks } from '../types/homeDashboard.ts'

export type Thresholds = { warn: number; danger: number }

export type PressureLevel = 'warn' | 'danger' | null

export const CPU_THRESHOLDS: Thresholds = { warn: 80, danger: 90 }
export const HEAP_THRESHOLDS: Thresholds = { warn: 75, danger: 85 }
export const RAM_THRESHOLDS: Thresholds = { warn: 90, danger: 95 }
export const DISK_THRESHOLDS: Thresholds = { warn: 85, danger: 90 }

export const diskThresholds = (watermarks?: DiskWatermarks | null): Thresholds => ({
  warn: watermarks?.lowPercent ?? DISK_THRESHOLDS.warn,
  danger: watermarks?.highPercent ?? DISK_THRESHOLDS.danger
})

export const pressureLevel = (value?: number | null, thresholds?: Thresholds): PressureLevel => {
  if (value == null || Number.isNaN(value) || !thresholds) return null
  if (value >= thresholds.danger) return 'danger'
  if (value >= thresholds.warn) return 'warn'
  return null
}

export const pressureTextClass = (level: PressureLevel): string | undefined => {
  if (level === 'danger') return 'health--red'
  if (level === 'warn') return 'health--yellow'
  return undefined
}

export const pressureBarColor = (level: PressureLevel): string => {
  if (level === 'danger') return 'negative'
  if (level === 'warn') return 'warning'
  return 'primary'
}

export const formatPercent = (value?: number | null): string => {
  if (value == null || Number.isNaN(value)) return '-'
  return `${Math.round(value)}%`
}
