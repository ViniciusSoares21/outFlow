import { useState, type FormEvent } from 'react'
import { CalendarDays, CreditCard } from 'lucide-react'
import type { Category, Debt, DebtPayload, PaymentDestination } from '../types'
import { todayISO } from '../lib/format'
import { Dialog } from './Dialog'

type Props = {
  debt: Debt | null
  categories: Category[]
  destinations: PaymentDestination[]
  onClose: () => void
  onSave: (payload: DebtPayload) => Promise<void>
}

const inputClass = 'form-input'

function addMonths(date: string, offset: number) {
  const [year, month, day] = date.split('-').map(Number)
  const firstDay = new Date(year, month - 1 + offset, 1)
  const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate()
  const due = new Date(firstDay.getFullYear(), firstDay.getMonth(), Math.min(day, lastDay))
  return `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`
}

export function DebtDialog({ debt, categories, destinations, onClose, onSave }: Props) {
  const [description, setDescription] = useState(debt?.description ?? '')
  const [amount, setAmount] = useState(debt?.total_amount ?? '')
  const [purchaseDate, setPurchaseDate] = useState(debt?.purchase_date ?? todayISO())
  const [categoryId, setCategoryId] = useState(String(debt?.category_id ?? categories[0]?.id ?? ''))
  const [destinationId, setDestinationId] = useState(String(debt?.payment_destination_id ?? destinations[0]?.id ?? ''))
  const [installmentCount, setInstallmentCount] = useState('1')
  const [firstDueDate, setFirstDueDate] = useState(todayISO())
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setFormError('')
    const payload: DebtPayload = {
      description: description.trim(),
      total_amount: Number(amount),
      purchase_date: purchaseDate,
      category_id: Number(categoryId),
      payment_destination_id: Number(destinationId),
    }
    if (!debt) {
      const count = Number(installmentCount)
      payload.installment_count = count
      payload.due_dates = Array.from({ length: count }, (_, index) => addMonths(firstDueDate, index))
    }
    try {
      await onSave(payload)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível salvar os dados.')
      setBusy(false)
    }
  }

  return (
    <Dialog
      title={debt ? 'Editar conta' : 'Adicionar conta'}
      description={debt ? 'Atualize os dados desta despesa.' : 'Registre uma nova conta e organize as parcelas.'}
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={submit} className="dialog-form">
        <label className="field field-full">
          <span>Descrição da conta</span>
          <input className={inputClass} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ex.: Aluguel do apartamento" maxLength={255} required />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Valor total</span>
            <div className="input-with-icon"><span>R$</span><input className={inputClass} type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0,00" required disabled={Boolean(debt)} /></div>
            {debt && <small className="field-note">O valor das parcelas já geradas permanece o mesmo.</small>}
          </label>
          <label className="field">
            <span>Data da compra</span>
            <input className={inputClass} type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} required />
          </label>
          <label className="field">
            <span>Categoria</span>
            <select className={inputClass} value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
              <option value="" disabled>Selecione uma categoria</option>
              {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Destino do pagamento</span>
            <select className={inputClass} value={destinationId} onChange={(event) => setDestinationId(event.target.value)} required>
              <option value="" disabled>Selecione um destino</option>
              {destinations.map((destination) => <option value={destination.id} key={destination.id}>{destination.recipient_name} · {destination.institution}</option>)}
            </select>
          </label>
        </div>
        {!debt && (
          <div className="installment-box">
            <div className="installment-box-heading"><span className="mini-icon"><CreditCard size={16} /></span><div><strong>Parcelamento</strong><small>As parcelas terão valores iguais, com ajuste de centavos.</small></div></div>
            <div className="form-grid">
              <label className="field">
                <span>Quantidade de parcelas</span>
                <input className={inputClass} type="number" min="1" max="120" value={installmentCount} onChange={(event) => setInstallmentCount(event.target.value)} required />
              </label>
              <label className="field">
                <span>Vencimento da 1ª parcela</span>
                <div className="input-with-icon"><CalendarDays size={16} /><input className={inputClass} type="date" value={firstDueDate} onChange={(event) => setFirstDueDate(event.target.value)} required /></div>
              </label>
            </div>
          </div>
        )}
        {formError && <p className="form-error">{formError}</p>}
        {(categories.length === 0 || destinations.length === 0) && <p className="form-hint">Cadastre pelo menos uma categoria e um destino antes de registrar uma conta.</p>}
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="button button-primary" disabled={busy || categories.length === 0 || destinations.length === 0}>
            {busy ? 'Salvando…' : debt ? 'Salvar alterações' : 'Adicionar conta'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
