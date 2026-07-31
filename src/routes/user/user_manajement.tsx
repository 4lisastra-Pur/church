import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/user/user_manajement')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/user/user_manajement"!</div>
}
