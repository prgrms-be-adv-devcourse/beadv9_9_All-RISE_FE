type ApiResponse = {
    errNo: number
    errMsg?: string | null
}

const apiErrorMessages: Partial<Record<number, string>> = {
    1: '로그인 시간이 만료됐어요. 다시 로그인해 주세요.',
    2: '인증 정보를 확인하고 다시 로그인해 주세요.',
    11: '입력한 내용을 확인해 주세요.',
    12: '요청한 정보를 찾을 수 없어요.',
    13: '이미 등록된 항목이에요.',
    14: '이 작업을 할 권한이 없어요.',
    15: '현재 상태에서는 이 작업을 진행할 수 없어요.',
    101: '요청 내용을 다시 확인해 주세요.',
    500: '서비스에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
    501: '인증에 실패했어요. 로그인 정보를 확인해 주세요.',
}

export async function requestApi<T extends ApiResponse>(
    path: string,
    options?: RequestInit,
): Promise<T> {
    const response = await fetch(path, options).catch((cause: unknown) => {
        if (options?.signal?.aborted) throw cause

        throw new Error('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.', {
            cause,
        })
    })

    const body = (await response.json().catch(() => null)) as T | null

    if (!response.ok || body?.errNo !== 0) {
        if (import.meta.env.DEV) {
            console.warn('API 요청 실패', {
                status: response.status,
                errNo: body?.errNo,
            })
        }

        const errNo = body?.errNo
        const message = typeof errNo === 'number' ? apiErrorMessages[errNo] : undefined

        throw new Error(message ?? '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
    }

    return body
}