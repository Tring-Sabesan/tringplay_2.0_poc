import type { FieldDef, SettingValue } from '../types'

type Opts = Partial<FieldDef>
export const sw = (key: string, label: string, description: string, group: string, o: Opts = {}): FieldDef => ({
  key,
  label,
  description,
  type: 'boolean',
  control: 'switch',
  default: false,
  group,
  ...o
})
export const tx = (key: string, label: string, description: string, group: string, o: Opts = {}): FieldDef => ({
  key,
  label,
  description,
  type: 'string',
  control: 'text',
  default: '',
  group,
  ...o
})
export const nm = (key: string, label: string, description: string, group: string, def: number, o: Opts = {}): FieldDef => ({
  key,
  label,
  description,
  type: 'number',
  control: 'number',
  default: def,
  group,
  ...o
})
export const se = (key: string, label: string, description: string, group: string, options: readonly string[], def: SettingValue, o: Opts = {}): FieldDef => ({
  key,
  label,
  description,
  type: 'string',
  control: 'select',
  default: def,
  options,
  group,
  ...o
})
export const ls = (key: string, label: string, description: string, group: string, def: string[], o: Opts = {}): FieldDef => ({
  key,
  label,
  description,
  type: 'list',
  control: 'list',
  default: def,
  group,
  ...o
})
