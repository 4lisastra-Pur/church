import type { getAccessDetailGroup } from '#/db/access/accessDetail'
import { createFileRoute } from '@tanstack/react-router'

type Data = Awaited<ReturnType<typeof getAccessDetailGroup>>['data'][number]

export const Route = createFileRoute('/access/access_detail')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/access/access_detail"!</div>
}
