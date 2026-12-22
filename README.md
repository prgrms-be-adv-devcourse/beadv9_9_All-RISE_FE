# All:RISE 프론트엔드

React, TypeScript, Vite

## 개발 환경

Node.js 24 LTS 사용을 권장합니다. 초기 세팅은 Node.js `v24.24.0`에서 확인했습니다.

## 로컬 실행

프로젝트 최상위 폴더에서 아래 명령을 순서대로 실행합니다.

```sh
npm install
npm run dev
```

기본 주소는 `http://localhost:5173`입니다.

## 발표용 화면 미리보기

| 화면 | 개발 서버 주소 |
| --- | --- |
| 로그인 전 공연 화면 | [localhost:5173](http://localhost:5173/) |
| 로그인 후 미리보기 | [localhost:5173/?preview=account-header](http://localhost:5173/?preview=account-header) |
| 판매자 센터 | [localhost:5173/seller](http://localhost:5173/seller) |
| 관리자 콘솔 | [localhost:5173/admin](http://localhost:5173/admin) |

미리보기는 예시 계정과 데이터를 사용합니다. 팀에 링크를 공유할 때는 팀원이 접속할 수 있는 프론트엔드 주소 뒤에 위 경로를 붙입니다.

장바구니의 결제 성공·실패 미리보기 버튼을 누르면 각 결과 화면이 열립니다.

공유용 정적 파일은 다음 명령으로 생성합니다.

```sh
npm run build -- --mode demo
```

호스팅에서 위 경로로 바로 접속할 수 있도록 SPA 폴백을 `index.html`로 설정합니다.

## 코드 검사와 빌드

| 명령 | 용도 |
| --- | --- |
| `npm run lint` | Oxlint로 코드 검사 |
| `npm test` | 공통 API 응답과 오류 처리 테스트 실행 |
| `npm run build` | TypeScript 타입 검사 및 배포용 파일 생성 |

## 공통 알림

### 화면에서 직접 띄우기

저장 완료나 화면 안내를 표시할 때는 컴포넌트에서 `useToast()`로 `showAlert()`를 가져와 호출합니다.

```tsx
import { useToast } from '@/components/common/useToast'

export function AlertExample() {
  const { showAlert } = useToast()

  return (
    <button
      type="button"
      onClick={() => void showAlert({
        title: '저장 완료',
        message: '변경사항이 저장됐어요.',
        status: 'success',
      })}
    >
      알림 보기
    </button>
  )
}
```

`status`는 `info`(기본값), `success`, `warning`, `error` 중에서 지정합니다.

### API 요청 실패 알림 받기

각 도메인의 `api.ts`에서 `@/api/client`의 `requestApi()`를 사용합니다. HTTP 상태가 `2xx`이고 `errNo`가 `0`이면 응답 본문을 반환합니다.

```ts
import { requestApi } from '@/api/client'

export function getMyOrders() {
  return requestApi('/api/orders/me')
}
```

`/api/orders/me`는 예시 경로입니다. 로컬 개발 서버의 `/api` 요청은 Vite 프록시를 통해 `http://localhost:8080`으로 전달됩니다.

요청에 실패하면 기본적으로 공통 알림을 표시하고 `ApiError`를 던집니다. 응답에서 확인한 `errNo`와 `httpStatus`는 `ApiError`에 담깁니다.

| 실패 상황 | 공통 알림 문구 |
| --- | --- |
| HTTP `4xx` | 백엔드의 `errMsg`를 우선 사용합니다. 문구가 비어 있으면 프론트 기본 안내를 사용합니다. |
| HTTP `5xx` | 백엔드의 공통 서버 오류(`errNo: 500`) 응답에 포함된 `errMsg`를 사용합니다. 문구가 비어 있거나 프록시 오류 등으로 공통 응답을 읽을 수 없으면 프론트 기본 안내를 사용합니다. |
| 연결 실패 또는 예상과 다른 응답 | 상황에 맞는 프론트 공통 안내를 표시합니다. |

폼 입력란에 오류를 직접 표시하는 요청에는 `requestApi(path, { showErrorAlert: false })`를 사용합니다. 호출부에서 `ApiError`를 받아 필요한 안내를 표시할 수 있습니다.

## Oxlint 주요 검사 항목

현재 설정은 `.oxlintrc.json`에 있습니다. Oxlint의 기본 `correctness` 규칙과 `react`, `typescript`, `oxc` 플러그인을 사용합니다.

| 규칙 | 어떤 상황에서 표시되나요? | 현재 수준 |
| --- | --- | --- |
| `no-unused-vars` | 선언한 변수나 `import`로 가져온 이름을 사용하지 않았을 때 | 경고 |
| `react/jsx-no-duplicate-props` | 같은 JSX 요소에 `className` 같은 속성을 두 번 적었을 때 | 경고 |
| `react/exhaustive-deps` | `useEffect`의 의존성 배열에 필요한 값이 빠졌을 때 | 경고 |
| `typescript/no-duplicate-enum-values` | 같은 `enum`의 여러 항목에 동일한 값을 직접 지정했을 때 | 경고 |
| `react/rules-of-hooks` | `useState`나 `useEffect`를 `if`문이나 반복문 안에서 호출했을 때 | 오류 |
| `react/only-export-components` | 화면의 빠른 갱신을 위해, 컴포넌트 파일에서 공용 함수 등을 컴포넌트와 함께 내보낼 때 | 경고 |

마지막 두 규칙은 프로젝트 설정에 수준이 명시돼 있습니다. `react/only-export-components`에서는 문자열이나 숫자 같은 기본형 상수를 컴포넌트와 함께 내보내는 것을 허용합니다.

검사 메시지가 나오면 **파일 경로 → 줄 번호 → 규칙 이름** 순서로 보면 해당 코드를 찾기 쉽습니다. **오류(Error)**가 있으면 검사 명령이 실패합니다. **경고(Warning)**는 검토할 위치를 알려주며, 경고만 있으면 검사 명령은 성공합니다.

현재 적용되는 검사 설정을 확인하려면 아래 명령을 실행합니다.

```sh
npm run lint -- --print-config
```

[Oxlint 공식 규칙 문서](https://oxc.rs/docs/guide/usage/linter/rules)
