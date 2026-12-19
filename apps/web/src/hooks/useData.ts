'use client'

import {
    useCallback,
    useEffect,
    useState
} from 'react'

import { api } from '@/lib/api-client'

type DataState<T> = {
    key: string
    data?: T
    error?: string
}

type UseDataResult<T> = {
    data: T | undefined
    error: string | undefined
    isLoading: boolean
    retry: () => void
}

export function useData<T>(
    path: string
): UseDataResult<T> {

    const [attempt, setAttempt] = useState(0)

    const [state, setState] = useState<DataState<T>>({
        key: ''
    })

    const key = `${path}#${attempt}`

    const retry = useCallback(() => {
        setAttempt(previous => previous + 1)
    }, [])

    useEffect(() => {

        const controller = new AbortController()

        async function fetchData() {
            try {

                const data = await api<T>(
                    path,
                    'GET',
                    undefined,
                    controller.signal
                )

                if (controller.signal.aborted) {
                    return
                }

                setState({
                    key,
                    data
                })

            } catch (error) {

                if (controller.signal.aborted) {
                    return
                }

                setState({
                    key,
                    error:
                        error instanceof Error
                            ? error.message
                            : 'ไม่สามารถโหลดข้อมูลได้'
                })
            }
        }

        void fetchData()

        return () => {
            controller.abort()
        }

    }, [path, key])

    const isLoading = state.key !== key

    return {
        data: isLoading ? undefined : state.data,
        error: isLoading ? undefined : state.error,
        isLoading,
        retry
    }
}