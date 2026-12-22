import { useQuery } from '@tanstack/react-query'
import { clientService } from '@/features/clients/services/clientService'
import { useTemplateStore } from '@/features/templates/store/templateStore'

/** The sample client whose static content (posters, titles, sections) fills the builder's components: the client's template, else client-a. */
export function useContentClient(clientId: string | undefined): string {
  const { data: client } = useQuery({ queryKey: ['client', clientId], queryFn: () => clientService.get(clientId!), enabled: !!clientId && !clientId.startsWith('tpl:') })
  return useTemplateStore.getState().all().find((t) => t.id === client?.templateId)?.clientId ?? 'client-a'
}
