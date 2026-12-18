type ApiResponse = {
    errNo: number
    errMsg?: string | null
}

type ApiErrorSeverity = 'warning' | 'error'

type ApiErrorFeedback = {
    severity: ApiErrorSeverity
    message: string
}

type ApiErrorContext = {
    errNo?: number
    httpStatus?: number
    cause?: unknown
}

type ApiRequestOptions = RequestInit & {
    showErrorAlert?: boolean
}

export class ApiError extends Error {
    readonly severity: ApiErrorSeverity
    readonly errNo: number | undefined
    readonly httpStatus: number | undefined

    constructor(feedback: ApiErrorFeedback, context: ApiErrorContext = {}) {
        super(feedback.message, { cause: context.cause })
        this.name = 'ApiError'
        this.severity = feedback.severity
        this.errNo = context.errNo
        this.httpStatus = context.httpStatus
    }
}

const serverError: ApiErrorFeedback = {
    severity: 'error',
    message: '서비스에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
}

const networkError: ApiErrorFeedback = {
    severity: 'error',
    message: '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.',
}

const unknownError: ApiErrorFeedback = {
    severity: 'error',
    message: '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.',
}

const authenticationError: ApiErrorFeedback = {
    severity: 'warning',
    message: '인증에 실패했어요. 로그인 정보를 확인해 주세요.',
}

const permissionError: ApiErrorFeedback = {
    severity: 'warning',
    message: '이 작업을 할 권한이 없어요.',
}

const apiErrorMessages: Partial<Record<number, ApiErrorFeedback>> = {
    1: { severity: 'warning', message: '로그인 시간이 만료됐어요. 다시 로그인해 주세요.' },
    2: { severity: 'warning', message: '인증 정보를 확인하고 다시 로그인해 주세요.' },
    11: { severity: 'warning', message: '입력한 내용을 확인해 주세요.' },
    12: { severity: 'warning', message: '요청한 정보를 찾을 수 없어요.' },
    13: { severity: 'warning', message: '이미 등록된 항목이에요.' },
    14: permissionError,
    15: { severity: 'warning', message: '현재 상태에서는 이 작업을 진행할 수 없어요.' },
    101: { severity: 'warning', message: '요청 내용을 다시 확인해 주세요.' },
    500: serverError,
    501: authenticationError,
}

const httpErrorMessages: Partial<Record<number, ApiErrorFeedback>> = {
    401: authenticationError,
    403: permissionError,
}

type ApiErrorListener = (error: ApiError) => void

const apiErrorListeners = new Set<ApiErrorListener>()

export function subscribeApiErrors(listener: ApiErrorListener): () => void {
    apiErrorListeners.add(listener)

    return () => {
        apiErrorListeners.delete(listener)
    }
}

function rejectRequest(error: ApiError, showErrorAlert: boolean): never {
    if (import.meta.env.DEV) {
        console.warn('API 요청 실패', {
            status: error.httpStatus,
            errNo: error.errNo,
        })
    }

    if (showErrorAlert) {
        apiErrorListeners.forEach((listener) => {
            try {
                listener(error)
            } catch (cause: unknown) {
                if (import.meta.env.DEV) {
                    console.warn('API 오류 알림 처리 실패', cause)
                }
            }
        })
    }

    throw error
}

export async function requestApi<T extends ApiResponse>(
    path: string,
    options: ApiRequestOptions = {},
): Promise<T> {
    const { showErrorAlert = true, ...requestOptions } = options

    const response = await fetch(path, requestOptions).catch((cause: unknown) => {
        if (requestOptions.signal?.aborted) throw cause

        return rejectRequest(new ApiError(networkError, { cause }), showErrorAlert)
    })

    const body = (await response.json().catch((cause: unknown) => {
        if (requestOptions.signal?.aborted) throw cause

        return null
    })) as T | null

    if (response.ok && body?.errNo === 0) return body

    const errNo = typeof body?.errNo === 'number' ? body.errNo : undefined
    const feedback = errNo === undefined ? undefined : apiErrorMessages[errNo]
    const message = response.status >= 500
        ? serverError
        : feedback ?? httpErrorMessages[response.status] ?? unknownError

    return rejectRequest(
        new ApiError(message, { errNo, httpStatus: response.status }),
        showErrorAlert,
    )
}