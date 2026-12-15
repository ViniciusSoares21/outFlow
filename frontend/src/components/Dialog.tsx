import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type DialogProps = {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  size?: 'sm' | 'lg'
}

export function Dialog({ title, description, onClose, children, size = 'sm' }: DialogProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal-card ${size === 'lg' ? 'modal-card-lg' : ''}`} role="dialog" aria-modal="true">
        <header className="modal-header">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="icon-button" aria-label="Fechar" onClick={onClose}><X size={19} /></button>
        </header>
        {children}
      </section>
    </div>
  )
}

export function ConfirmDialog({
  title,
  description,
  onCancel,
  onConfirm,
  busy,
}: {
  title: string
  description: string
  onCancel: () => void
  onConfirm: () => void
  busy?: boolean
}) {
  return (
    <Dialog title={title} description={description} onClose={onCancel}>
      <div className="dialog-actions">
        <button className="button button-secondary" onClick={onCancel}>Cancelar</button>
        <button className="button button-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Excluindo…' : 'Excluir'}
        </button>
      </div>
    </Dialog>
  )
}
