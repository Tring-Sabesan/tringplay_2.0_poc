import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, EyeOff, Image as ImageIcon, LayoutPanelTop, PanelBottom, Plus, Rows3, Trash2, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useBuilderStore } from '../store/builderStore'
import { COMPONENTS, componentDef } from '../data/components'
import { newBlock, uid } from '../data/defaultConfig'
import { sameSelection, type BlockComponent, type Section as PageSection, type Selection } from '../types/config'

const Layer = ({ active, hidden, onClick, children }: { active: boolean; hidden?: boolean; onClick: () => void; children: React.ReactNode }) => (
  <div onClick={onClick} className={cn('group flex h-9 cursor-pointer items-center gap-1 rounded-md pl-0.5 pr-1.5 text-[13px] transition-colors duration-150', active ? 'is-active bg-brand-tint font-medium text-fg' : 'text-muted hover:bg-surface-3 hover:text-fg', hidden && 'opacity-60')}>
    {children}
  </div>
)
const Act = ({ title, onClick, children, always }: { title: string; onClick: () => void; children: React.ReactNode; always?: boolean }) => (
  <Tooltip content={title}>
    <button
      aria-label={title}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={cn('rounded p-1 text-faint transition-all duration-150 hover:bg-surface-3 hover:text-fg [&_svg]:size-4', always ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}
    >
      {children}
    </button>
  </Tooltip>
)
function Group({ title, count, action, children, defaultOpen = true, nested }: { title: string; count?: number; action?: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean; nested?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={cn(nested ? 'ml-3 pl-1.5' : 'mt-4 first:mt-0')}>
      <div className="flex h-7 items-center justify-between pr-0.5">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex flex-1 items-center gap-1 rounded px-1 text-left text-[13px] font-semibold text-fg transition-colors">
          <ChevronDown className={cn('size-3.5 text-faint transition-transform duration-200', !open && '-rotate-90')} />
          {title}
          {count !== undefined && <span className="rounded bg-surface-3 px-1.5 text-xs tabular-nums text-muted">{count}</span>}
        </button>
        {action}
      </div>
      <div className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  )
}
const Kind = ({ icon: I }: { icon: LucideIcon }) => <I strokeWidth={1.75} className="size-4 shrink-0 text-faint group-[.is-active]:text-brand" />

export function LeftPanel() {
  const config = useBuilderStore((s) => s.config)
  const page = useBuilderStore((s) => s.page)
  const selection = useBuilderStore((s) => s.selection)
  const st = useBuilderStore.getState()
  if (!config) return null
  const is = (s: Selection) => sameSelection(selection, s)
  const eye = (v: boolean) => (v ? <Eye /> : <EyeOff />)

  if (page !== 'home') {
    const p = page
    return (
      <div className="p-3">
        <Group title={p === 'details' ? 'Details page elements' : 'Player elements'} count={config[p].elements.length}>
          {config[p].elements.map((e) => (
            <Layer key={e.id} active={is({ kind: 'element', page: p, id: e.id })} hidden={!e.visible} onClick={() => st.select({ kind: 'element', page: p, id: e.id })}>
              <span className={cn('flex-1 truncate', !e.visible && 'line-through')}>{e.label}</span>
              <Act always={!e.visible} title={e.visible ? 'Hide' : 'Show'} onClick={() => st.patchElement(p, e.id, { visible: !e.visible })}>
                {eye(e.visible)}
              </Act>
            </Layer>
          ))}
        </Group>
      </div>
    )
  }

  const add = (component: BlockComponent) => {
    const s = newBlock(component)
    st.setSections([...config.home.sections, s])
    st.select({ kind: 'section', id: s.id })
  }
  const iconOf = (s: PageSection): LucideIcon => (s.kind === 'block' ? componentDef(s.component).icon : s.kind === 'hero' ? ImageIcon : Rows3)
  const sections = config.home.sections
  const move = (from: number, to: number) => {
    const next = [...sections]
    next.splice(to, 0, ...next.splice(from, 1))
    st.setSections(next)
  }
  return (
    <div className="p-3">
      <Group title="Header">
        <Layer active={is({ kind: 'header' })} onClick={() => st.select({ kind: 'header' })}>
          <span className="grid w-5 place-items-center">
            <Kind icon={LayoutPanelTop} />
          </span>
          <span className="flex-1 px-1">Header & logo</span>
        </Layer>
      </Group>

      <Group
        title="Sections"
        count={sections.length}
        action={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Add section" className="size-5">
                <Plus />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {COMPONENTS.map((c) => (
                <DropdownMenuItem key={c.id} onSelect={() => add(c.id)}>
                  <c.icon />
                  {c.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        {sections.map((s, i) => (
          <Layer key={s.id} active={is({ kind: 'section', id: s.id })} hidden={!s.visible} onClick={() => st.select({ kind: 'section', id: s.id })}>
            <Kind icon={iconOf(s)} />
            <span className={cn('flex-1 truncate pl-1', !s.visible && 'line-through')}>{s.title || (s.kind === 'block' ? componentDef(s.component).label : '')}</span>
            <Act always={!s.visible} title={s.visible ? 'Hide' : 'Show'} onClick={() => st.patchSection(s.id, { visible: !s.visible })}>
              {eye(s.visible)}
            </Act>
            {i > 0 && <Act title="Move up" onClick={() => move(i, i - 1)}><ArrowUp /></Act>}
            {i < sections.length - 1 && <Act title="Move down" onClick={() => move(i, i + 1)}><ArrowDown /></Act>}
            <Act
              title="Duplicate"
              onClick={() => {
                const i = sections.findIndex((x) => x.id === s.id)
                st.setSections([...sections.slice(0, i + 1), { ...s, id: uid(), title: `${s.title} copy` }, ...sections.slice(i + 1)])
              }}
            >
              <Copy />
            </Act>
            <Act
              title="Delete"
              onClick={() => {
                st.setSections(sections.filter((x) => x.id !== s.id))
                if (is({ kind: 'section', id: s.id })) st.select(null)
              }}
            >
              <Trash2 />
            </Act>
          </Layer>
        ))}
      </Group>
      {sections.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted">Nothing here yet. Pick a component below, or use + to add one.</p>}
      <div className="mt-4 space-y-2.5">
        <div className="px-1 text-[13px] font-semibold">Add a component</div>
        <div className="grid grid-cols-2 gap-1.5">
          {COMPONENTS.map((c) => (
            <button key={c.id} onClick={() => add(c.id)} title={c.blurb} className="flex flex-col gap-2 rounded-lg bg-surface-3 p-2.5 text-left text-xs text-muted transition-colors duration-150 hover:bg-surface-3/60 hover:text-fg">
              <c.icon className="size-4" strokeWidth={1.75} />
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <Group title="Footer">
        <Layer active={is({ kind: 'footer' })} hidden={!config.footer.visible} onClick={() => st.select({ kind: 'footer' })}>
          <span className="grid w-5 place-items-center">
            <Kind icon={PanelBottom} />
          </span>
          <span className={cn('flex-1 px-1', !config.footer.visible && 'line-through')}>Footer · {config.footer.look}</span>
          <Act always={!config.footer.visible} title={config.footer.visible ? 'Hide' : 'Show'} onClick={() => st.patchFooter({ visible: !config.footer.visible })}>
            {eye(config.footer.visible)}
          </Act>
        </Layer>
      </Group>
    </div>
  )
}
