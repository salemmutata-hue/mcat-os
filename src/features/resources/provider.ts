import type { Resource } from '@/data/types'
import { describeLink, type LinkProvider } from '@/lib/links'

/** Where a resource lives: Google Drive, YouTube, the web, or an uploaded file. */
export function resourceProvider(resource: Resource): LinkProvider | 'upload' {
  return resource.source === 'upload' || !resource.url ? 'upload' : describeLink(resource.url).provider
}
