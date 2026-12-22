/* eslint-disable react-refresh/only-export-components */
import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, X } from 'lucide-react'
import { message } from '../lib/api'

export const cx = (...a) => a.filter(Boolean).join(' ')

export function Button({ kind = 'gold', size, busy, to, className, children, ...rest }) {
  const c = cx('btn', `btn-${kind}`, size === 'sm' && 'btn-sm', className)
  if (to) return <Link to={to} className={c} {...rest}>{children}</Link>
  return <button type="button" className={c} disabled={busy || rest.disabled} {...rest}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}</button>
}

/** Label, hint and error wired to one control. Children is a function that receives the props for the control. */
export function Field({ label, error, hint, children, className }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-medium">{label}</label>
      {children({ id, className: 'field', 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-d` : undefined })}
      {(error || hint) && <p id={`${id}-d`} className={cx('mt-1 text-[.95rem]', error ? 'text-rose' : 'text-haze')}>{error || hint}</p>}
    </div>
  )
}
export const Input = ({ label, error, hint, className, ...rest }) => <Field {...{ label, error, hint, className }}>{(p) => <input {...p} {...rest} />}</Field>
export const Area = ({ label, error, hint, className, rows = 4, ...rest }) => <Field {...{ label, error, hint, className }}>{(p) => <textarea {...p} rows={rows} {...rest} />}</Field>
export const Select = ({ label, error, hint, className, options, ...rest }) => (
  <Field {...{ label, error, hint, className }}>{(p) => <select {...p} {...rest}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option> })}</select>}</Field>
)
export function Check({ label, className, ...rest }) {
  return <label className={cx('flex min-h-11 cursor-pointer items-center gap-3', className)}><input type="checkbox" className="size-5 accent-violet" {...rest} />{label}</label>
}

export const Loading = ({ label = 'Loading' }) => <div role="status" className="flex items-center justify-center gap-3 py-16 text-haze"><Loader2 className="size-5 animate-spin" aria-hidden />{label}</div>
export function Empty({ title, children }) {
  return <div className="px-6 py-14 text-center"><p className="font-display text-xl">{title}</p>{children && <div className="mx-auto mt-2 max-w-md text-haze">{children}</div>}</div>
}
export function Problem({ error, retry }) {
  return <div role="alert" className="panel border-rose/60 p-5"><p>{message(error)}</p>{retry && <Button kind="line" size="sm" className="mt-3" onClick={() => retry()}>Try again</Button>}</div>
}
/** Loading, error and empty states for a query, in one place. */
export function Load({ q, empty, children }) {
  if (q.isPending) return <Loading />
  if (q.isError) return <Problem error={q.error} retry={q.refetch} />
  const none = Array.isArray(q.data) ? !q.data.length : q.data?.items && !q.data.items.length
  return none && empty ? empty : children(q.data)
}

export function Dialog({ open, onClose, title, wide, children }) {
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} onCancel={onClose} className={cx('m-auto max-h-[92dvh] w-[min(100%-1.5rem,var(--w))] overflow-auto rounded-xl border border-line bg-ink p-0 text-moon backdrop:bg-black/70')} style={{ '--w': wide ? '60rem' : '32rem' }}>
      {open && <div className="p-6"><div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-2xl">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded hover:bg-dusk"><X className="size-5" /></button></div>{children}</div>}
    </dialog>
  )
}

export function Confirm({ ask, onClose }) {
  return (
    <Dialog open={!!ask} onClose={onClose} title={ask?.title}>
      <p className="text-haze">{ask?.text}</p>
      <div className="mt-6 flex justify-end gap-3"><Button kind="line" onClick={onClose}>Keep it</Button><Button kind="danger" onClick={() => { ask.run(); onClose() }}>{ask?.action}</Button></div>
    </Dialog>
  )
}

export function Tabs({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, text]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx('min-h-11 rounded-md border px-4 font-medium', value === v ? 'border-gold bg-gold/15 text-gold' : 'border-line text-haze hover:text-moon')}>{text}</button>)}
    </div>
  )
}

const TONE = { SUCCESS: 'leaf', PAID: 'leaf', CONFIRMED: 'leaf', COMPLETED: 'leaf', PUBLISHED: 'leaf', SENT: 'leaf', ACTIVE: 'leaf', NOT_REQUIRED: 'leaf', FAILED: 'rose', CANCELLED: 'rose', EXPIRED: 'rose', NEEDS_RESCHEDULE: 'rose', INACTIVE: 'rose' }
export function Status({ value, children }) {
  const t = TONE[value]
  return <span className={cx('inline-block rounded px-2 text-[.95rem] whitespace-nowrap', t === 'leaf' ? 'bg-leaf/15 text-leaf' : t === 'rose' ? 'bg-rose/15 text-rose' : 'bg-gold/15 text-gold')}>{children || (value || '').toLowerCase().replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase())}</span>
}

export function PageHead({ title, children }) {
  return <div className="border-b border-line bg-gradient-to-b from-dusk to-night"><div className="wrap py-14 md:py-20"><h1 className="max-w-4xl">{title}</h1>{children && <div className="mt-4 max-w-2xl text-lg text-haze">{children}</div>}</div></div>
}
