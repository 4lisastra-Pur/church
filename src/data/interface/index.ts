export interface iSearchPaggination {
  search: string
  limit: number
  page: number
}

export interface iSearchPagginationMore {
  id: number
  search: string
  limit: number
  page: number
}

export interface iSessionData {
  nip?: string
  nama?: string
  roles?: string
}

export interface iSelectedItemAppManajement {
  connId: number // updaterServerClient.id (for delete)
  appId: number // updaterServerApp.id (for insert + delete)
}
