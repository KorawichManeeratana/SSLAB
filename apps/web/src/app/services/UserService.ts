import { sessionId } from '@/lib/current-user'
import { findViewer } from '@/app/repositories/UserRepository'
export async function getViewer(request: Request) {
    const id = await sessionId(request)
    if (!id || !Number.isSafeInteger(id) || id < 1 || id > 2147483647) return null
    return findViewer(id)
}
