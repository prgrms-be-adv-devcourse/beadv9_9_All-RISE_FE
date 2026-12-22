import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import { Link } from 'react-router'
import type { To } from 'react-router'
import { performanceCategories } from '../data/homePerformances'
import { sellerShowTime } from '../data/sellerShowRegistration'
import type { SellerShowDraft, SellerShowSession } from '../data/sellerShowRegistration'

type SellerShowCategory = Exclude<(typeof performanceCategories)[number], { id: 'all' }>

const categories = performanceCategories.filter(
  (category): category is SellerShowCategory => category.id !== 'all',
)

const sessionFields = [
  { name: 'startsAt', label: '공연 시작' },
  { name: 'endsAt', label: '공연 종료' },
  { name: 'bookingOpensAt', label: '예매 시작' },
  { name: 'bookingClosesAt', label: '예매 종료' },
] as const

function createSession(): SellerShowSession {
  return { id: crypto.randomUUID(), startsAt: '', endsAt: '', bookingOpensAt: '', bookingClosesAt: '' }
}

type SellerShowDetailsFormProps = {
  showsTo: To
  onNext: (draft: SellerShowDraft) => void
}

export default function SellerShowDetailsForm({ showsTo, onNext }: SellerShowDetailsFormProps) {
  const [sessions, setSessions] = useState(() => [createSession()])
  const [error, setError] = useState('')
  const [poster, setPoster] = useState<{ file: File; previewUrl: string } | null>(null)
  const posterInput = useRef<HTMLInputElement>(null)
  const posterButton = useRef<HTMLButtonElement>(null)
  const endDate = sessions.reduce((latest, { endsAt }) => endsAt > latest ? endsAt : latest, '').slice(0, 10)

  useEffect(() => () => {
    if (poster) URL.revokeObjectURL(poster.previewUrl)
  }, [poster])

  function handlePosterSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''

    if (file) setPoster({ file, previewUrl: URL.createObjectURL(file) })
  }

  function removePoster() {
    setPoster(null)
    posterButton.current?.focus()
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (name: string) => String(data.get(name) ?? '').trim()
    const title = field('title')
    const category = categories.find(({ id }) => id === data.get('category'))

    if (!title || !category) {
      setError('공연명과 카테고리를 확인해 주세요.')
      return
    }

    for (let index = 0; index < sessions.length; index += 1) {
      const session = sessions[index]
      const prefix = (index + 1) + '회차의 '
      const startsAt = sellerShowTime(session.startsAt)
      const endsAt = sellerShowTime(session.endsAt)
      const bookingOpensAt = sellerShowTime(session.bookingOpensAt)
      const bookingClosesAt = sellerShowTime(session.bookingClosesAt)

      if (!(startsAt < endsAt)) {
        setError(prefix + '공연 종료는 시작보다 늦어야 해요.')
        return
      }
      if (!(bookingOpensAt < bookingClosesAt && bookingClosesAt <= startsAt)) {
        setError(prefix + '예매 종료는 예매 시작 이후, 공연 시작 전까지로 설정해 주세요.')
        return
      }
    }

    setError('')
    onNext({
      title,
      category: category.id,
      ageRating: field('ageRating'),
      runtime: field('runtime'),
      bookingLimit: Number(data.get('bookingLimit')),
      cast: field('cast'),
      organizer: field('organizer'),
      description: field('description'),
      attendanceNotes: field('attendanceNotes'),
      poster: poster?.file ?? null,
      sessions,
    })
  }

  return (
    <form className="seller-registration__form" onSubmit={handleSubmit}>
      <section className="seller-panel seller-registration__panel" aria-labelledby="seller-show-details-title">
        <h2 id="seller-show-details-title" className="seller-panel__heading">기본 정보</h2>
        <div className="seller-registration__fields">
          <label>
            공연명
            <input name="title" placeholder="공연 제목" maxLength={100} required />
          </label>
          <label>
            카테고리
            <select name="category" defaultValue="" required>
              <option value="" disabled>선택해 주세요</option>
              {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="seller-registration__fields seller-registration__fields--three">
          <label>
            관람 등급
            <input name="ageRating" placeholder="예: 만 7세 이상" />
          </label>
          <label>
            관람 시간
            <input name="runtime" placeholder="예: 150분" />
          </label>
          <label>
            회차당 1인 예매 한도
            <select name="bookingLimit" defaultValue={4}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((limit) => <option key={limit} value={limit}>{limit}석</option>)}
            </select>
          </label>
          <label>
            출연진
            <input name="cast" placeholder="출연자 또는 팀 이름" />
          </label>
          <label>
            주최·주관
            <input name="organizer" placeholder="주최사 또는 주관사 이름" />
          </label>
          <label>
            공연 종료일
            <input type="date" value={endDate} readOnly aria-describedby="seller-show-end-note" />
            <small id="seller-show-end-note">마지막 회차의 종료일이 표시돼요.</small>
          </label>
        </div>
        <div className="seller-registration__fields seller-registration__fields--poster">
          <div className="seller-registration__poster-field">
            <span>포스터</span>
            <input ref={posterInput} type="file" accept="image/*" onChange={handlePosterSelection} hidden />
            <div className="seller-registration__poster">
              <button
                ref={posterButton}
                className="seller-registration__poster-button"
                data-has-image={poster !== null}
                type="button"
                aria-label={poster ? '포스터 이미지 변경' : '포스터 이미지 업로드'}
                aria-describedby={poster ? undefined : 'seller-show-poster-ratio'}
                onClick={() => posterInput.current?.click()}
              >
                {poster ? <img src={poster.previewUrl} alt="" /> : (
                  <>
                    <span>이미지 업로드</span>
                    <span id="seller-show-poster-ratio">3:4 권장</span>
                  </>
                )}
              </button>
              {poster && (
                <button
                  className="seller-registration__poster-remove"
                  type="button"
                  aria-label="포스터 이미지 삭제"
                  onClick={removePoster}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          </div>
          <div className="seller-registration__form">
            <label>
              공연 상세 설명
              <textarea name="description" placeholder="공연 구성, 출연진 소개, 공연장 안내" rows={5} />
            </label>
            <label>
              관람 유의사항 (선택)
              <input name="attendanceNotes" placeholder="예: 공연 중 촬영 금지" />
            </label>
          </div>
        </div>
      </section>

      <section className="seller-panel seller-registration__panel" aria-labelledby="seller-show-sessions-title">
        <div className="seller-registration__heading">
          <h2 id="seller-show-sessions-title" className="seller-panel__heading">회차 및 예매 기간</h2>
          <p>각 회차의 공연 시간과 예매 기간을 입력해 주세요. 시간은 한국 시간 기준이에요.</p>
        </div>
        {sessions.map((session, index) => (
          <fieldset className="seller-registration__session" key={session.id}>
            <legend>{index + 1}회차</legend>
            <div className="seller-registration__fields seller-registration__fields--schedule">
              {sessionFields.map(({ name, label }) => (
                <label key={name}>
                  {label}
                  <input
                    type="datetime-local"
                    value={session[name]}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setSessions((current) => current.map((item) =>
                        item.id === session.id ? { ...item, [name]: value } : item,
                      ))
                    }}
                    required
                  />
                </label>
              ))}
            </div>
            {sessions.length > 1 && (
              <button
                className="seller-registration__remove"
                type="button"
                onClick={() => setSessions((current) => current.filter(({ id }) => id !== session.id))}
                aria-label={(index + 1) + '회차 삭제'}
              >
                회차 삭제
              </button>
            )}
          </fieldset>
        ))}
        <button
          className="seller-registration__secondary seller-registration__add"
          type="button"
          onClick={() => {
            const session = createSession()
            setSessions((current) => [...current, session])
          }}
        >
          + 회차 추가
        </button>
      </section>

      {error && <p className="seller-registration__error" role="alert">{error}</p>}
      <div className="seller-registration__actions">
        <Link className="seller-registration__secondary" to={showsTo}>내 공연으로</Link>
        <button className="seller-primary" type="submit">다음 · 공연장·좌석</button>
      </div>
    </form>
  )
}
