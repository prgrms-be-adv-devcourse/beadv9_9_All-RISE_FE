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

## 코드 검사와 빌드

| 명령 | 용도 |
| --- | --- |
| `npm run lint` | Oxlint로 코드 검사 |
| `npm run build` | TypeScript 타입 검사 및 배포용 파일 생성 |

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