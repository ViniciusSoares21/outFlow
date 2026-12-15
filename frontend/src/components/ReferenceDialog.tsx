import { useState, type FormEvent } from 'react'
import type { Category, PaymentDestination } from '../types'
import { Dialog } from './Dialog'

type Props = {
  kind: 'category' | 'destination'
  initial: Category | PaymentDestination | null
  onClose: () => void
  onSave: (value: { name?: string; recipient_name?: string; institution?: string }) => Promise<void>
}

export function ReferenceDialog({ kind, initial, onClose, onSave }: Props) {
  const category = kind === 'category' ? initial as Category | null : null
  const destination = kind === 'destination' ? initial as PaymentDestination | null : null
  const [name, setName] = useState(category?.name ?? '')
  const [recipientName, setRecipientName] = useState(destination?.recipient_name ?? '')
  const [institution, setInstitution] = useState(destination?.institution ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave(kind === 'category' ? { name: name.trim() } : { recipient_name: recipientName.trim(), institution: institution.trim() })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar os dados.')
      setBusy(false)
    }
  }

  return (
    <Dialog
      title={`${initial ? 'Editar' : 'Nova'} ${kind === 'category' ? 'categoria' : 'destino'}`}
      description={kind === 'category' ? 'Use categorias para manter suas despesas organizadas.' : 'Informe quem recebe o pagamento e a instituição.'}
      onClose={onClose}
    >
      <form className="dialog-form" onSubmit={submit}>
        {kind === 'category' ? (
          <label className="field"><span>Nome da categoria</span><input autoFocus className="form-input" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} placeholder="Ex.: Moradia" required /></label>
        ) : (
          <>
            <label className="field"><span>Beneficiário</span><input autoFocus className="form-input" value={recipientName} onChange={(event) => setRecipientName(event.target.value)} maxLength={150} placeholder="Ex.: Condomínio Solar" required /></label>
            <label className="field"><span>Instituição</span><input className="form-input" value={institution} onChange={(event) => setInstitution(event.target.value)} maxLength={100} placeholder="Ex.: Banco do Brasil" required /></label>
          </>
        )}
        {error && <p className="form-error">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Dialog>
  )
}
