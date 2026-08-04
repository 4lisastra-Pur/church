import { createFileRoute, redirect, useNavigate, useSearch } from '@tanstack/react-router'
import { Layout } from '../../components/page/layout'
import { Pencil } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAccessListGroup } from '#/db/access/accessList'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '#/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { DataTable } from '#/components/page/data-table'
import { TablePagination } from '#/components/page/table-pagination'
import { Toolbar } from '#/components/page/toolbar'
import type { TabValue } from '#/components/page/toolbar'
import { useActiveTabFilter } from '#/lib/use-active-tab-filter'
import { useAccessListManajementDialog } from '#/hooks/accessList/useAccessListManajementDialog'
import { AccessListManajement } from '#/components/page/accessList/accessListManajement'
import { getUserSession } from '#/lib/get-session'

type Data = Awaited<ReturnType<typeof getAccessListGroup>>['data'][number]

export const Route = createFileRoute('/access/')({
  beforeLoad: async () => {
    const session = await getUserSession()
    if (!session) throw redirect({ to: '/login' })
  },
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      search: (search.search as string) || '',
      page: Number(search.page) || 1,
      limit: Number(search.limit) || 10,
    }
  },
})

function RouteComponent() {
  const navigate = useNavigate()
  const routeLink1 = '/access/' // same as createFileRoute '/access/'
  const routeLink2 = '/access' // same but without last back slash
  const searchParams = useSearch({ from: routeLink1 })
  const [tempSearch, setTempSearch] = useState(searchParams.search)
  const [activeTab, setActiveTab] = useState<TabValue>('all')
  const [showAllMap, setShowAllMap] = useState<Record<number, boolean>>({})
  const accessListDialog = useAccessListManajementDialog()


  const { data, isLoading, isError } = useQuery({
    queryKey: ['getAccessListGroup', searchParams],
    queryFn: () => {
      return getAccessListGroup({ data: searchParams })
    },
  })

  const handlePageChange = (newPage: number) => {
    navigate({
      to: routeLink2,
      search: (prev) => ({
        search: prev.search ?? '',
        limit: prev.limit ?? 10,
        page: newPage,
      }),
    })
  }

  const handleLimitChange = (newLimit: string) => {
    navigate({
      to: routeLink2,
      search: (prev) => ({
        ...prev,
        search: prev.search ?? '',
        limit: Number(newLimit),
        page: 1, // Reset page when limit changes to prevent out-of-bounds error
      }),
    })
  }

  const columns = useMemo<ColumnDef<Data>[]>(
    () => [
      {
        id: 'number',
        header: 'No.',
        size: 20,
        cell: ({ row }) => {
          return <div>{row.index + 1}</div>
        },
      },
      {
        id: 'name',
        header: 'Access',
        size: 200,
        cell: ({ row }) => {
          return (
            <div>
              <span className="text-gray-400 text-xs">[{row.original.id}]</span>
              <span className="font-bold"> {row.original.name}</span>
            </div>
          )
        },
      },
      {
        id: 'active',
        header: 'Status',
        size: 80,
        cell: ({ row }) => {
          return (
            <div>
              {row.original.active ? (
                <Badge
                  variant={'secondary'}
                  className="bg-green-200 text-gray-500"
                >
                  Active
                </Badge>
              ) : (
                <Badge variant={'destructive'}>Inactive</Badge>
              )}
            </div>
          )
        },
      },
      {
        id: 'accessList',
        header: 'Access Detail',
        size: 20,
        cell: ({ row }) => {
          const dataDetail = row.original.accessList
          const showAll = showAllMap[row.original.id] ?? false
          const displayLimit = 3
          const hasMore = dataDetail.length > displayLimit
          const displayData = showAll
            ? dataDetail
            : dataDetail.slice(0, displayLimit)

          const toggle = () => {
            console.log('toggle clicked for clientId:', row.original.id)
            setShowAllMap((prev) => ({
              ...prev,
              [row.original.id]: !prev[row.original.id],
            }))
          }
          return (
            <div className="flex flex-wrap gap-1 items-center">
              {displayData.map((detail, idx) =>
                <Badge
                  key={idx}
                  // onClick={() => handleFungtionBadgeClick(app.appId)}
                  variant="secondary"
                >
                  {detail.accessDetailName}
                </Badge>
              )}
              {hasMore && !showAll && (
                <Badge
                  onClick={toggle}
                  variant="secondary"
                  className="cursor-pointer bg-black text-white hover:bg-gray-800"
                >
                  +{dataDetail.length - displayLimit} more
                </Badge>
              )}
              {showAll && hasMore && (
                <Badge
                  onClick={toggle}
                  variant="secondary"
                  className="cursor-pointer bg-black text-white hover:bg-gray-800"
                >
                  Show less
                </Badge>
              )}
            </div>)
        },
      },
      {
        id: 'date',
        header: 'Date',
        size: 20,
        cell: ({ row }) => {
          return (
            <div className="flex flex-col">
              <div>
                <span>Last Create : </span>
                <span>{row.original.createAt}</span>
              </div>
              <div>
                <span>Last Update : </span>
                <span>{row.original.lastCreate}</span>
              </div>
            </div>
          )
        },
      },
      {
        id: 'action',
        header: 'Action',
        size: 80,
        cell: ({ row }) => {
          return (
            <div className="flex flex-row space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => accessListDialog.openManajement(row.original)}
                    className="bg-yellow-300 hover:bg-yellow-400">
                    <Pencil />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit {row.original.name}</TooltipContent>
              </Tooltip>
            </div>
          )
        },
      },
    ],
    [],
  )

  const filteredData = useActiveTabFilter(data?.data, activeTab)

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: -1,
    columnResizeMode: 'onChange',
    filterFns: { fuzzy: () => true },
  })

  const totalCount =
    activeTab === 'all' ? (data?.total ?? 0) : filteredData.length
  const pageCount = Math.ceil(totalCount / searchParams.limit) || 1

  return (
    <Layout className="flex flex-col overflow-hidden">

      <Toolbar
        searchValue={tempSearch}
        onSearchChange={setTempSearch}
        onSearchSubmit={() =>
          navigate({
            to: routeLink2,
            search: (prev) => ({
              search: tempSearch,
              limit: prev.limit ?? 10,
              page: 1,
            }),
          })
        }
        searchPlaceholder="Search access name or id then ENTER"
        activeTab={activeTab}
        onTabChange={setActiveTab}
        limit={searchParams.limit}
        onLimitChange={handleLimitChange}
      // onInsert and insertLabel not passed -> Add button renders disabled
      />

      <DataTable table={table} isLoading={isLoading} isError={isError} />

      <TablePagination
        page={searchParams.page}
        pageCount={pageCount}
        total={totalCount}
        itemLabel="Access List"
        onPageChange={handlePageChange}
      />

      <AccessListManajement {...accessListDialog} />
    </Layout>
  )
}
