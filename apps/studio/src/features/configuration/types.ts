export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }
export type JsonObject = { [key: string]: JsonValue }
export type SettingValue = string | number | boolean | null | string[] | Record<string, string>

export type Control = 'switch' | 'text' | 'textarea' | 'number' | 'select' | 'color' | 'list' | 'localized'
export type FieldType = 'boolean' | 'string' | 'number' | 'list' | 'localized'

/** One entry of the centralized configuration schema. Forms, validation and JSON all derive from this. */
export interface FieldDef {
  key: string
  label: string
  description: string
  type: FieldType
  control: Control
  default: SettingValue
  group: string
  section?: string
  options?: readonly string[]
  min?: number
  max?: number
  url?: boolean
  email?: boolean
  required?: boolean
  dependsOn?: string
  advanced?: boolean
  platforms?: string[]
  providers?: string[]
  kind?: 'capability' | 'visibility'
}

export interface Issue {
  severity: 'error' | 'warning'
  key: string
  message: string
  group?: string
}
