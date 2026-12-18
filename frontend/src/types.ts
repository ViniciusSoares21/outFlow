export type InstallmentPayment = {
  id: number
  debt_id: number
  sequence_number: number
  amount: string
  due_date: string
  paid_at: string | null
}

export type InstallmentOut = {
   id: number
    sequence_number: number
    amount: string
    due_date: string
    paid_at: string | null
    debt: DebtInstallment
    status: 'paid' | 'pending' | 'overdue'
}

export type DebtInstallment = {
  id: number
  description: string
  total_amount: string
  category: CategoryOut
  payment_destination: PaymentDestinationOut
}

export type PaymentDestinationOut = {
  id: number
  recipient_name: string
  institution: string
}

export type CategoryOut = {
  id: number
  name: string
}

export type Debt = {
  id: number
  description: string
  total_amount: string
  purchase_date: string
  category_id: number
  payment_destination_id: number
  created_at: string
  installments: InstallmentPayment[]
}

export type Category = {
  id: number
  name: string
}

export type PaymentDestination = {
  id: number
  recipient_name: string
  institution: string
}

export type DebtPayload = {
  description: string
  total_amount: number
  purchase_date: string
  category_id: number
  payment_destination_id: number
  installment_count?: number
  due_dates?: string[]
}

export type InstallmentPayload = Omit<InstallmentPayment, 'id'>
export type PageKey = 'overview' | 'debts' | 'installments' | 'categories' | 'destinations'
