import type { Table as TanstackTable } from '@tanstack/react-table'
import { flexRender } from '@tanstack/react-table'

interface DataTableProps<TData> {
  table: TanstackTable<TData>
  isLoading: boolean
  isError: boolean
  emptyMessage?: string
  errorMessage?: string
}

export function DataTable<TData>({
  table,
  isLoading,
  isError,
  emptyMessage = 'No data found.',
  errorMessage = "Error! Can't Get Data.",
}: DataTableProps<TData>) {
  const colSpan = table.getAllLeafColumns().length

  return (
    <div className="flex w-full overflow-hidden rounded-xl border border-gray-200 shadow-xl">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  style={{ width: header.getSize() }}
                  className="px-3 py-3 text-left text-xs font-medium text-gray-500"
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
        <tbody className="bg-gray-200/5">
          {isLoading ? (
            <tr>
              <td colSpan={colSpan} className="py-8 text-center text-gray-400">
                Loading...
              </td>
            </tr>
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
