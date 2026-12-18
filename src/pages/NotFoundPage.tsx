import { Link } from 'react-router'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <div className="not-found-page" lang="ko">
      <header className="not-found-page__header">
        <div className="not-found-page__brand">
          <span className="not-found-page__brand-mark" aria-hidden="true" />
          zari
        </div>
      </header>

      <main className="not-found-page__main">
        <section className="not-found-page__card" aria-labelledby="not-found-title">
          <div className="not-found-page__illustration" aria-hidden="true">
            <span className="not-found-page__ticket" />
          </div>
          <h1 id="not-found-title">페이지를 찾을 수 없습니다</h1>
          <p className="not-found-page__message">입력한 주소를 다시 확인해 주세요.</p>
          <Link className="not-found-page__home" to="/">홈으로 이동</Link>
        </section>
      </main>
    </div>
  )
}
