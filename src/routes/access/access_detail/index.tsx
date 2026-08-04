import { DataTable } from '#/components/page/data-table'
import { Layout } from '#/components/page/layout'
import { TablePagination } from '#/components/page/table-pagination'
import { Toolbar, type TabValue } from '#/components/page/toolbar'
import { getAccessDetailGroup } from '#/db/access/accessDetail'
import { getUserSession } from '#/lib/get-session'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { redirect } from '@tanstack/react-router'

type Data = Awaited<ReturnType<typeof getAccessDetailGroup>>['data'][number]

export const Route = createFileRoute('/access/access_detail/')({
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
    }
})

function RouteComponent() {
    const navigate = useNavigate()
    const routeLink1 = '/access/access_detail/'
    const routeLink2 = '/access/access_detail'
    const searchParams = useSearch({ from: routeLink1 })
    const [tempSearch, setTempSearch] = useState(searchParams.search)
    const [activeTab, setActiveTab] = useState<TabValue>('all')

    const { data, isLoading, isError } = useQuery({
        queryKey: ['getAccessDetailGroup', searchParams],
        queryFn: () => {
            return getAccessDetailGroup({ data: searchParams })
        }
    })

    const handlePageChange = (newPage: number) => {
        navigate({
            to: routeLink2,
            search: (prev) => ({
                search: prev.search ?? '',
                limit: prev.limit ?? 10,
                page: newPage,
            })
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


    // --- Table ---------------------------------------------------------------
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
                header: 'Access Detail',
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
        ], [])


    const table = useReactTable({
        data: data?.data ?? [],
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        pageCount: -1,
        columnResizeMode: 'onChange',
        filterFns: { fuzzy: () => true },
    })
    const totalCount =
        activeTab === 'all' ? (data?.total ?? 0) : data?.data?.length ?? 0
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
        </Layout>
    )
}
