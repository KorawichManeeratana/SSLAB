export type HttpMethod =
    | 'GET'
    | 'POST'
    | 'PUT'
    | 'PATCH'
    | 'DELETE'

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message)
        this.name = 'ApiError'
    }
}

export async function api<T>(
    path: string,
    method: HttpMethod = 'GET',
    body?: unknown,
    signal?: AbortSignal
): Promise<T> {

    if (!path.startsWith('/api/') || path.includes('\\')) {
        throw new Error('Invalid API path')
    }

    const isFormData = body instanceof FormData

    const response = await fetch(path, {
        method,
        signal,
        credentials: 'same-origin',
        cache: 'no-store',

        ...(body !== undefined && method !== 'GET'
            ? {
                headers: isFormData
                    ? undefined
                    : {
                        'Content-Type': 'application/json'
                    },

                body: isFormData
                    ? body
                    : JSON.stringify(body)
            }
            : {})
    })

    const result: unknown = await response
        .json()
        .catch(() => null)

    if (!response.ok) {
        const message =
            result &&
            typeof result === 'object' &&
            'error' in result &&
            typeof result.error === 'string'
                ? result.error
                : `เกิดข้อผิดพลาด (${response.status})`

        throw new ApiError(message, response.status)
    }

    if (
        !result ||
        typeof result !== 'object' ||
        !('data' in result)
    ) {
        throw new ApiError(
            'รูปแบบข้อมูลจาก Server ไม่ถูกต้อง',
            response.status
        )
    }

    return result.data as T
}