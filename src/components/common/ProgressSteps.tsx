import './ProgressSteps.css'

export type ProgressStep = {
  label: string
  note: string
  state: 'waiting' | 'active' | 'completed' | 'approved' | 'rejected'
  current?: boolean
}

type ProgressStepsProps = {
  label: string
  steps: readonly ProgressStep[]
  className: string
}

export default function ProgressSteps({ label, steps, className }: ProgressStepsProps) {
  return (
    <ol className={'progress-steps ' + className} role="list" aria-label={label}>
      {steps.map((step, index) => (
        <li key={step.label} aria-current={step.current ? 'step' : undefined} data-state={step.state}>
          <span className="progress-steps__icon" aria-hidden="true">
            {(step.state === 'active' || step.state === 'waiting') && index + 1}
          </span>
          <span className="progress-steps__copy">
            <strong>{step.label}</strong>
            <span>{step.note}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
