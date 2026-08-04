import { DeleteAccessManajement } from '#/components/page/access/deleteAccessManajement'
import { DisEnableAccessManajement } from '#/components/page/access/disEnableAccessManajement'
import { PatchAccessManajement } from '#/components/page/access/patchAccessManajement'
import { PostAccessManajement } from '#/components/page/access/postAccessManajement'
import { DataTable } from '#/components/page/data-table'
import { Layout } from '#/components/page/layout'
import { TablePagination } from '#/components/page/table-pagination'
import { Toolbar } from '#/components/page/toolbar'
import type { TabValue } from '#/components/page/toolbar'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { getAccessGroup } from '#/db/access/access'
import { useDeleteAccessDialog } from '#/hooks/access/useDeleteAccessDialog'
import { useDisEnableAccessDialog } from '#/hooks/access/useDisEnableAccessDialog'
import { usePatchAccessDialog } from '#/hooks/access/usePatchAccessDialog'
import { usePostAccessDialog } from '#/hooks/access/usePostAccessDialog'
import { getUserSession } from '#/lib/get-session'
import { useActiveTabFilter } from '#/lib/use-active-tab-filter'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect, useNavigate, useSearch } from '@tanstack/react-router'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { Circle, CircleSlash2, Pencil, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'

type Data = Awaited<ReturnType<typeof getAccessGroup>>['data'][number]

export const Route = createFileRoute('/access/access_manajement/')({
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
  const routeLink1 = '/access/access_manajement/'
  const routeLink2 = '/access/access_manajement'
  const searchParams = useSearch({ from: routeLink1 })
  const [tempSearch, setTempSearch] = useState(searchParams.search)
  const [activeTab, setActiveTab] = useState<TabValue>('all')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['getAccessGroup', searchParams],
    queryFn: () => {
      return getAccessGroup({ data: searchParams })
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
        page: 1,
      }),
    })
  }

  // --- Dialog ---------------------------------------------------------
  const insertDialog = usePostAccessDialog()
  const patchDialog = usePatchAccessDialog()
  const disEnableDialog = useDisEnableAccessDialog()
  const deleteDialog = useDeleteAccessDialog()

  // --- Table ----------------------------------------------------------------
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
        id: 'description',
        header: 'description',
        size: 200,
        cell: ({ row }) => {
          return <div>{row.original.description}</div>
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
            </div>
          )
        },
      },
      {
        id: 'action',
        header: 'Action',
        size: 20,
        cell: ({ row }) => {
          return (
            <div className="flex flex-col sm:flex-row gap-2 ">
              {/* EDIT */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => patchDialog.openPatch(row.original)}
                    className="bg-yellow-300 hover:bg-yellow-400"
                  >
                    <Pencil />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit {row.original.name}</TooltipContent>
              </Tooltip>

              {/* DISENABLE */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => disEnableDialog.openDisEnable(row.original)}
                    className={`${row.original.active ? 'bg-rose-700 hover:bg-rose-800' : 'bg-green-400 hover:bg-green-500'}`}
                  >
                    {row.original.active ? <CircleSlash2 /> : <Circle />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {row.original.active ? 'Diactive' : 'Active'}{' '}
                    {row.original.name}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* DELETE */}
              {!row.original.active && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={() => deleteDialog.openDelete(row.original)}
                      className="hover:bg-gray-900"
                    >
                      <Trash2 />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Permanent Delete {row.original.name}</p>
                  </TooltipContent>
                </Tooltip>
              )}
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
        onInsert={insertDialog.openInput}
        insertLabel="Add Access"
      />


      <div className="min-h-0 flex-1">
        <DataTable
          table={table}
          isLoading={isLoading}
          isError={isError}
          skeletonRowCount={searchParams.limit}
        />
      </div>


      <TablePagination
        page={searchParams.page}
        pageCount={pageCount}
        total={totalCount}
        itemLabel="Access"
        onPageChange={handlePageChange}
      />


      <PostAccessManajement {...insertDialog} />
      <PatchAccessManajement {...patchDialog} />
      <DisEnableAccessManajement {...disEnableDialog} />
      <DeleteAccessManajement {...deleteDialog} />
    </Layout>
  )
}
