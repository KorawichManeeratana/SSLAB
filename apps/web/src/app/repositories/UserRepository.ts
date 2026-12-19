import { prisma } from '@sslab/db'
export function findViewer(id: number) {
    return prisma.users.findFirst({
        where: {
            id,
            user_status: 'available',
            OR: [
                { role: { in: ['teacher', 'admin'] } },
                { courseMember: { some: { status: 'accepted' } } },
            ],
        },
        select: { id: true, first_name: true, last_name: true, role: true },
    })
}
