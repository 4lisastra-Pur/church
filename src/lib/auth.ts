import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { getChurchUserByEmail } from './get-church-user'


export const auth = betterAuth({
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const data = await getChurchUserByEmail({ data: user.email })

          if (!data.success) {
            throw new Error('This Google account is not registered as a church member')
          }

          // no field changes needed — just allow creation to proceed
          return { data: user }
        },
      },
    },
  },
  plugins: [tanstackStartCookies()], // keep this last
})