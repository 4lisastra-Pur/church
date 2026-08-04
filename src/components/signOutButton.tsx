import { authClient } from '#/lib/auth-client'
import { useRouter } from '@tanstack/react-router'
import { Button } from './ui/button'

export function LogoutButton() {
    const router = useRouter()

    return (
        <Button
            onClick={async () => {
                await authClient.signOut()
                router.navigate({ to: '/login' })
            }}
            className='w-fit'
        >
            Keluar
        </Button>
    )
}