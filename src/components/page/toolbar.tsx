import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from '#/components/ui/select'
import { Plus, Search } from 'lucide-react'

export const TABS = ['all', 'active', 'diactive'] as const
export type TabValue = (typeof TABS)[number]

export const DEFAULT_LIMIT_OPTIONS = [10, 15, 20] as const

interface ToolbarProps {
  // search
  searchValue: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  searchPlaceholder?: string

  // tabs
  activeTab: TabValue
  onTabChange: (tab: TabValue) => void

  // insert button - if onInsert not passed, button is disabled
  onInsert?: () => void
  insertLabel?: string

  // limit select
  limit: number
  limitOptions?: readonly number[]
  onLimitChange: (limit: string) => void

  // extra slot, in case a page needs something else next to the button
  children?: ReactNode
}

export function Toolbar({
  searchValue,
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = 'Search then ENTER',
  activeTab,
  onTabChange,
  onInsert,
  insertLabel = 'Add Data',
  limit,
  limitOptions = DEFAULT_LIMIT_OPTIONS,
  onLimitChange,
  children,
}: ToolbarProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <div className="flex h-9 max-w-sm flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-white">
        <Search className="ml-2 size-4 text-gray-400" />
        <Input
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSearchSubmit()
          }}
          className="w-full rounded border p-2"
        />
      </div>

      <Select value={String(limit)} onValueChange={onLimitChange}>
        <SelectTrigger>{limit} / page</SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            {limitOptions.map((l) => (
              <SelectItem key={l} value={String(l)}>
                {l}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <div className="ml-auto flex gap-1">
        {TABS.map((tab) => (
          <Button
            key={tab}
            variant="outline"
            onClick={() => onTabChange(tab)}
            className={`text-sm ${
              activeTab === tab
                ? 'border-blue-600 bg-blue-600 font-bold text-white hover:bg-blue-700 hover:text-white'
                : 'border-blue-600 bg-white font-bold text-blue-600 hover:bg-blue-100 hover:text-blue-600'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Button>
        ))}

        <Button
          disabled={!onInsert}
          onClick={onInsert}
          className="ml-5 border-green-400 bg-green-400 font-bold text-white hover:border-green-500 hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="size-4" strokeWidth={4} />
          {insertLabel}
        </Button>

        {children}
      </div>
    </div>
  )
}
