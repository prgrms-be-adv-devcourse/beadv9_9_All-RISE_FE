import { useState } from 'react'

const initialDetails = {
  email: 'minji.kim@gmail.com',
  name: '김민지',
  phone: '010-4417-5821',
  marketingOptIn: false,
  marketingChangedAt: Date.parse('2026-11-02T14:20:00+09:00'),
}

type ProfileDetails = typeof initialDetails
export type ProfileUpdate = Pick<ProfileDetails, 'phone' | 'marketingOptIn'>

const profileDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatProfileDateTime(timestamp: number) {
  return profileDateFormatter.format(timestamp)
}

export function useProfilePreview() {
  const [details, setDetails] = useState(initialDetails)

  function save(update: ProfileUpdate) {
    const now = Date.now()
    setDetails((current) => ({
      ...current,
      ...update,
      marketingChangedAt: current.marketingOptIn === update.marketingOptIn
        ? current.marketingChangedAt
        : now,
    }))
  }

  function reset() {
    setDetails(initialDetails)
  }

  return { details, save, reset }
}

export type ProfilePreview = ReturnType<typeof useProfilePreview>
