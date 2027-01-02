// The back office asks here (admin.rocketeerio.com). POST only, key in the Authorization header.
import { revalidateTag } from 'next/cache'
import { handle } from '../../../lib/owner-door'
import { TAG } from '../../../lib/settings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = (req) => handle(req, { refresh: () => revalidateTag(TAG) })
