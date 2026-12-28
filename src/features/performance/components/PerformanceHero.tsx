import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import './PerformanceHero.css'

const clickCueDuration = 960

const exchangeSteps = [
  {
    label: '교환 글 올리기',
    title: 'C구역 E열 6번',
    description: <>친구가 D구역 E열 9번에 있어요.<br />옆자리인 10번을 찾고 있어요.</>,
    action: '교환 글 등록',
    duration: 2800,
  },
  {
    label: '내 교환 글',
    title: '교환 제안이 도착했어요',
    description: <>D구역 E열 10번을 제안받았어요.<br />상대방에게는 좌석 정보만 보여요.</>,
    action: '제안 확인',
    duration: 2500,
  },
  {
    label: '교환 제안 확인',
    title: 'C구역 E열 6번 → D구역 E열 10번',
    description: <>수락하면 기존 티켓은 무효가 돼요.<br /><strong>교환으로 받은 티켓은 예매 취소가 불가능해요.</strong></>,
    action: '제안 수락',
    duration: 3500,
  },
  {
    label: '교환 완료',
    title: 'D구역 E열 10번',
    description: <>새 티켓이 발급됐어요. <strong>TK-7F3A-1288</strong></>,
    action: null,
    duration: 2700,
  },
]

function ExchangePreview() {
  const [stepIndex, setStepIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)
  const [hovered, setHovered] = useState(false)
  const stepButtons = useRef<(HTMLButtonElement | null)[]>([])
  const clickCueRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (paused || hasFocus || hovered) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const clickCue = clickCueRef.current
    const stepButton = stepButtons.current[stepIndex]
    const { duration } = exchangeSteps[stepIndex]
    let timer: number | undefined
    let clickTimer: number | undefined

    function clearPreviewTimers() {
      window.clearTimeout(timer)
      window.clearTimeout(clickTimer)
      clickCue?.removeAttribute('data-clicking')
      stepButton?.removeAttribute('data-playing')
    }

    function scheduleAdvance() {
      clearPreviewTimers()
      if (document.hidden || reducedMotion.matches) return

      stepButton?.setAttribute('data-playing', '')

      if (clickCue) {
        clickTimer = window.setTimeout(() => {
          clickCue.setAttribute('data-clicking', '')
        }, duration - clickCueDuration)
      }

      timer = window.setTimeout(() => {
        setStepIndex((index) => (index + 1) % exchangeSteps.length)
      }, duration)
    }

    scheduleAdvance()
    document.addEventListener('visibilitychange', scheduleAdvance)
    reducedMotion.addEventListener('change', scheduleAdvance)

    return () => {
      clearPreviewTimers()
      document.removeEventListener('visibilitychange', scheduleAdvance)
      reducedMotion.removeEventListener('change', scheduleAdvance)
    }
  }, [hasFocus, hovered, paused, stepIndex])

  function advanceStep() {
    const next = (stepIndex + 1) % exchangeSteps.length
    setStepIndex(next)
    stepButtons.current[next]?.focus({ preventScroll: true })
  }

  return (
    <section
      className="exchange-preview"
      aria-label="좌석 교환 체험"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false)
      }}
    >
      <div className="exchange-preview__browser" aria-hidden="true">
        <span>zari / exchange</span>
      </div>
      <div className="exchange-preview__heading">
        <strong>교환 게시판</strong>
        <small>이용 예시</small>
      </div>
      <p className="exchange-preview__meta">윈터 라이브 2026 · 1회차 · R석</p>
      <div className="exchange-preview__frames">
        {exchangeSteps.map((step, index) => (
          <article key={step.label} className="exchange-preview__frame" inert={index !== stepIndex}>
            <p className="exchange-preview__label">{step.label}</p>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
            {step.action ? (
              <button
                className="exchange-preview__advance"
                type="button"
                onClick={advanceStep}
                style={{ animationDuration: clickCueDuration + 'ms' }}
              >
                {step.action}
                {index === stepIndex && (
                  <span
                    ref={clickCueRef}
                    className="exchange-preview__click-cue"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round">
                      <path d="M4 2v16l4.2-4.1 2.9 6.2 2.6-1.3-2.9-6.1h6.1L4 2Z" />
                    </svg>
                  </span>
                )}
              </button>
            ) : (
              <div className="exchange-preview__seats" aria-label="교환 후 좌석">
                <span>8</span><span>9 · 친구</span><span>10 · 나</span><span>11</span>
              </div>
            )}
          </article>
        ))}
      </div>
      <div className="exchange-preview__controls">
        <div className="exchange-preview__timeline" role="group" aria-label="교환 체험 단계">
          {exchangeSteps.map((step, index) => (
            <button
              type="button"
              key={step.label}
              ref={(button) => { stepButtons.current[index] = button }}
              aria-label={step.label + ' 단계 보기'}
              aria-pressed={index === stepIndex}
              style={{ animationDuration: step.duration + 'ms' }}
              onClick={() => setStepIndex(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="exchange-preview__pause"
          aria-label={paused ? '자동 전환 재생' : '자동 전환 일시정지'}
          onClick={() => setPaused((current) => !current)}
        >
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
        </button>
      </div>
    </section>
  )
}

export default function PerformanceHero() {
  const { search } = useLocation()

  return (
    <section className="performance-hero" aria-labelledby="performance-hero-title">
      <div className="performance-hero__inner">
        <div className="performance-hero__copy">
          <p className="performance-hero__label">Zari만의 좌석 교환</p>
          <h1 id="performance-hero-title">따로 잡은 자리,<br /><span>나란히 앉고 싶다면?</span></h1>
          <p className="performance-hero__description">
            같은 공연의 같은 회차라면, 등급이 같은 좌석끼리 1:1로 바꿀 수 있어요.
            <br /><strong>공연 시작 24시간 전까지</strong> 무료로 교환할 수 있어요.
          </p>
          <div className="performance-hero__actions">
            <Link className="performance-hero__exchange-link" to={{ pathname: '/exchange', search }}>
              교환 게시판 보기
            </Link>
            <a href="#catalog">공연 둘러보기</a>
          </div>
        </div>
        <div className="performance-hero__visual">
          <ExchangePreview />
        </div>
      </div>
    </section>
  )
}
