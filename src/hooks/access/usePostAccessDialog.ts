import { usePostDialog } from '#/hooks/use-post-dialog'
import type { iPostAccess } from '#/data/interface/access'
import { postAccess } from '#/db/access/access'

export function usePostAccessDialog() {
  return usePostDialog<
    iPostAccess,
    { id: number; name: string; description: string }
  >({
    initData: { name: '', description: '', createIdUser: 0 },
    mutationFn: (payload) => postAccess({ data: payload }),
    queryKeyToInvalidate: ['getAccessGroup'],
    getSuccessLabel: (result) => result.name,
  })
}
