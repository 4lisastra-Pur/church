
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth-client'
import { getChurchUser } from '#/lib/get-church-user'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/login/')({
  validateSearch: (search: Record<string, unknown>): { error?: string } => ({
    error: typeof search.error === 'string' ? search.error : undefined,
  }),
  beforeLoad: async () => {
    const result = await getChurchUser()
    if (result.success) throw redirect({ to: '/dashboard' })
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { error } = Route.useSearch()

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#14182B] px-6">
      <div className="w-full max-w-sm">
        {/* signature mark — a single quiet arc, not decoration piled on decoration */}

        {error && (
          <div className="mb-6 text-center text-[13px] text-[#E0A96D] bg-[#2A2340] rounded-lg px-4 py-3">
            {error === 'unable_to_create_user'
              ? 'Akun Google ini belum terdaftar sebagai anggota jemaat. Hubungi admin untuk mendapatkan akses.'
              : 'Terjadi kesalahan saat masuk. Silakan coba lagi.'}
          </div>
        )}
        <div className="flex justify-center mb-8">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="26" stroke="#3A4270" strokeWidth="1" />
            <path
              d="M28 8 A20 20 0 0 1 48 28"
              stroke="#D9A55D"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="text-center mb-10">
          <h1
            className="text-[28px] leading-tight text-[#F3EFE4] mb-2"
            style={{ fontFamily: 'Lora, Georgia, serif', fontWeight: 500 }}
          >
            Selamat datang kembali
          </h1>
          <p className="text-[14px] text-[#8B93B8]">
            Masuk dengan akun Google jemaat Anda untuk melanjutkan
          </p>
        </div>

        <Button
          onClick={() =>
            authClient.signIn.social({
              provider: 'google',
              callbackURL: '/dashboard',
              errorCallbackURL: '/login',
            })
          }
          className="w-full flex items-center justify-center gap-3 h-12 rounded-lg bg-[#F3EFE4] text-[#14182B] text-[15px] font-medium hover:bg-white transition-colors"
        >
          <GoogleIcon />
          Masuk dengan Google
        </Button>

        <p className="text-center text-[12px] text-[#5C6491] mt-6 leading-relaxed">
          Akun harus terdaftar sebagai anggota jemaat.
          <br />
          Hubungi admin jika Anda belum memiliki akses.
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.71v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.61z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.97 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
    </svg>
  )
}
