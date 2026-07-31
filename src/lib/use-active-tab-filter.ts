import { useMemo } from 'react'
import type { TabValue } from '#/components/page/toolbar'

export function useActiveTabFilter<T extends { active: boolean | null }>(
  data: T[] | undefined,
  activeTab: TabValue,
) {
  return useMemo(() => {
    const rawData = data ?? []

    if (activeTab === 'active') {
      return rawData.filter((item) => item.active === true)
    }
    if (activeTab === 'diactive') {
      return rawData.filter((item) => item.active === false)
    }

    return rawData // 'all' returns everything
  }, [data, activeTab])
}
