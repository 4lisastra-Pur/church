import { getUserSession } from '#/lib/get-session'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/user/')({
  beforeLoad: async () => {
    const session = await getUserSession()
    if (!session) throw redirect({ to: '/login' })
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/user/"!</div>
}
