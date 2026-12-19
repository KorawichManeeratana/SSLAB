import { getViewer } from '@/app/services/UserService'
export async function GET(request: Request) {
    const headers = { 'Cache-Control': 'private, no-store' }
    const data = await getViewer(request)
    if (!data)
        return Response.json(
            { error: 'กรุณาเข้าสู่ระบบด้วยบัญชีที่เปิดใช้งาน' },
            { status: 401, headers },
        )
    return Response.json({ data }, { headers })
}
