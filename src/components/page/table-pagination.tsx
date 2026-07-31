import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '#/components/ui/pagination'
import { getVisiblePages } from '#/lib/pagination'

interface TablePaginationProps {
  page: number
  pageCount: number
  total: number
  itemLabel?: string
  onPageChange: (page: number) => void
}

export function TablePagination({
  page,
  pageCount,
  total,
  itemLabel = 'items',
  onPageChange,
}: TablePaginationProps) {
  const visiblePages = getVisiblePages(page, pageCount)

  return (
    <div className="mt-3 flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
      <div className="text-xs text-gray-500">
        Showing Page {page} of {pageCount} ({total} total {itemLabel})
      </div>

      <Pagination className="w-auto mx-0">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (page > 1) onPageChange(page - 1)
              }}
              className={
                page <= 1 ? 'pointer-events-none opacity-40' : 'cursor-pointer'
              }
            />
          </PaginationItem>

          {visiblePages.map((p, idx) => {
            if (p === 'ellipsis') {
              return (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              )
            }
            return (
              <PaginationItem key={p}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    onPageChange(p)
                  }}
                  isActive={page === p}
                  className="cursor-pointer"
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            )
          })}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault()
                if (page < pageCount) onPageChange(page + 1)
              }}
              className={
                page >= pageCount
                  ? 'pointer-events-none opacity-40'
                  : 'cursor-pointer'
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
