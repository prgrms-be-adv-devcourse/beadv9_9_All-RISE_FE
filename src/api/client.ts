import { getAuthHeaders } from './auth'
import { devApiProxyPrefix } from './config'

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

const networkError: ApiErrorFeedback = {
    severity: 'error',
    message: '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.',
}

const unknownError: ApiErrorFeedback = {
    severity: 'error',
    message: '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.',
}

const clientError: ApiErrorFeedback = {
    severity: 'warning',
    message: '요청 내용을 다시 확인해 주세요.',
}

// TODO: 회원 도메인 담당자가 토큰 오류(1, 2)에 errMsg를 연결한 뒤 이 임시 문구를 제거한다.
const tokenErrorMessages: Partial<Record<number, string>> = {
    1: '로그인 시간이 만료됐어요. 다시 로그인해 주세요.',
    2: '인증 정보를 확인하고 다시 로그인해 주세요.',
}

type ApiErrorListener = (error: ApiError) => void

const apiErrorListeners = new Set<ApiErrorListener>()

const apiBaseUrl = import.meta.env.DEV
    ? devApiProxyPrefix
    : (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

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

async function fetchWithAuth(path: string, options: RequestInit): Promise<Response> {
    // 호출부가 Headers를 넘기면 객체로 펼칠 때 내용이 사라져서 Headers끼리 합친다.
    const headers = new Headers(getAuthHeaders())
    new Headers(options.headers).forEach((value, name) => headers.set(name, value))

    return fetch(path, { ...options, headers })
}

export async function requestApi<T extends ApiResponse>(
    path: string,
    options: ApiRequestOptions = {},
): Promise<T> {
    const { showErrorAlert = true, ...requestOptions } = options
    const url = path.startsWith('/') && !path.startsWith('//') ? apiBaseUrl + path : path

    const response = await fetchWithAuth(url, requestOptions).catch((cause: unknown) => {
        if (requestOptions.signal?.aborted) throw cause

        return rejectRequest(new ApiError(networkError, { cause }), showErrorAlert)
    })

    const body = (await response.json().catch((cause: unknown) => {
        if (requestOptions.signal?.aborted) throw cause

        return null
    })) as T | null

    if (response.ok && body?.errNo === 0) return body

    const errNo = typeof body?.errNo === 'number' ? body.errNo : undefined
    const { status } = response
    const isClientError = status >= 400 && status < 500
    const isApiServerError = status >= 500 && errNo === 500
    const fallback = isClientError ? clientError : unknownError
    const serverMessage = (isClientError || isApiServerError) && typeof body?.errMsg === 'string'
        ? body.errMsg.trim()
        : ''
    const tokenMessage = isClientError && errNo !== undefined ? tokenErrorMessages[errNo] : undefined

    return rejectRequest(
        new ApiError(
            { ...fallback, message: serverMessage || tokenMessage || fallback.message },
            { errNo, httpStatus: status },
        ),
        showErrorAlert,
    )
}
