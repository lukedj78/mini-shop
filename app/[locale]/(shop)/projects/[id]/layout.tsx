import { PageBody } from '@/components/shop/page-body'
import { GoneNotice } from '../../_components/gone-notice'

/** Around the page and its «not found»: a project that leaves the sale at a press takes its page away, not the reason. */
export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageBody>
      <GoneNotice>{children}</GoneNotice>
    </PageBody>
  )
}
