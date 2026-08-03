import type { Table as TanstackTable } from '@tanstack/react-table'
import { flexRender } from '@tanstack/react-table'

interface DataTableProps<TData> {
  table: TanstackTable<TData>
  isLoading: boolean
  isError: boolean
  // How many skeleton rows to render while loading. Pass the current
  // page size (e.g. searchParams.limit) so it matches exactly how many
  // rows are about to arrive.
  skeletonRowCount?: number
  emptyMessage?: string
  errorMessage?: string
}

// Explicit gray-300/400 + animate-pulse instead of the shadcn Skeleton's
// default bg-muted token — bg-muted is very pale in most themes and can
// be nearly invisible against a light gray table background.
function SkeletonBar({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-300 ${className}`}
    />
  )
}

function SkeletonCell({ columnId }: { columnId: string }) {
  const id = columnId.toLowerCase()

  if (id === 'action') {
    return (
      <div className="flex flex-row gap-2">
        <SkeletonBar className="h-9 w-9 rounded-md bg-gray-400" />
        <SkeletonBar className="h-9 w-9 rounded-md bg-gray-400" />
      </div>
    )
  }

  if (id === 'active' || id === 'status') {
    return <SkeletonBar className="h-6 w-16 rounded-full bg-gray-300" />
  }

  if (id === 'number' || id === 'no') {
    return <SkeletonBar className="h-4 w-4" />
  }

  return <SkeletonBar className="h-4 w-full max-w-[180px]" />
}

export function DataTable<TData>({
  table,
  isLoading,
  isError,
  skeletonRowCount = 10,
  emptyMessage = 'No data found.',
  errorMessage = "Error! Can't Get Data.",
}: DataTableProps<TData>) {
  const columns = table.getAllLeafColumns()
  const colSpan = columns.length

  return (
    <div className="h-full w-full overflow-x-auto overflow-y-auto rounded-xl border border-gray-200 shadow-xl">
      <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  style={{ width: header.getSize() }}
                  className="sticky top-0 z-10 bg-gray-50 px-3 py-3 text-left text-xs font-medium text-gray-500"
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white">
          {isLoading ? (
            Array.from({ length: skeletonRowCount }).map((_, rowIndex) => (
              <tr
                key={`skeleton-${rowIndex}`}
                className="border-t border-gray-100"
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    style={{ width: column.getSize() }}
                    className="px-3 py-3"
                  >
                    <SkeletonCell columnId={column.id} />
                  </td>
                ))}
              </tr>
            ))
          ) : isError ? (
            <tr>
              <td colSpan={colSpan} className="py-8 text-center text-gray-400">
                {errorMessage}
              </td>
            </tr>
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-t border-gray-100 hover:bg-gray-50"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3 text-gray-500">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={colSpan} className="py-8 text-center text-gray-400">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}