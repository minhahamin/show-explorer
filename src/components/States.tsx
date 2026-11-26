import type { ReactNode } from 'react'
import { AlertIcon, SearchIcon } from './Icons'

const buttonCls =
  'inline-flex h-10 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-on-accent transition hover:bg-accent-strong'

export function ErrorState({
  title = '불러오지 못했어요',
  message,
  onRetry,
  busy,
}: {
  title?: string
  message?: string
  onRetry?: () => void
  busy?: boolean
}) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-danger">
        <AlertIcon width={24} height={24} />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      {message && <p className="text-sm text-muted">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} disabled={busy} className={`${buttonCls} mt-1 disabled:opacity-60`}>
          {busy ? '다시 시도하는 중...' : '다시 시도'}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-muted">
        <SearchIcon width={24} height={24} />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      {message && <p className="text-sm text-muted">{message}</p>}
      {action}
    </div>
  )
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={`${buttonCls} ${props.className ?? ''}`} />
}
