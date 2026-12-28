import 'server-only'
import { prisma } from '@sslab/db'
import { sessionId } from './current-user'
import { AppError } from './error'

export function requireSameOrigin(request: Request) {
    if (!process.env.APP_ORIGIN || request.headers.get('origin') !== process.env.APP_ORIGIN)
        throw new AppError('Invalid origin', 403)
}

export async function requireUser(request: Request) {
    const id = await sessionId(request)
    if (!id) throw new AppError('Authentication required', 401)
    const user = await prisma.users.findFirst({
        where: { id, user_status: 'available' },
        select: { id: true, role: true },
    })
    if (!user) throw new AppError('Forbidden', 403)
    return user
}
export type AuthUser = Awaited<ReturnType<typeof requireUser>>

export async function requireAdmin(request: Request) {
    const user = await requireUser(request)
    if (user.role !== 'admin') throw new AppError('Forbidden', 403)
    if (request.method !== 'GET') {
        requireSameOrigin(request)
        // Legacy generic writes must not bypass course permissions or grading locks.
        const payload = request.method === 'DELETE'
            ? { entity: new URL(request.url).searchParams.get('entity') }
            : await request.clone().json().catch(() => null)
        if (!['Faculty', 'Users'].includes(payload?.entity))
            throw new AppError('Use the course management API', 403)
        if (payload.data && Object.values(payload.data).some(v => v !== null && typeof v === 'object'))
            throw new AppError('Nested writes are not allowed', 400)
    }
}
