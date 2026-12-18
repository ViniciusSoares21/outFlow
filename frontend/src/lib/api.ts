import axios from 'axios'
import type {
  Category,
  Debt,
  DebtPayload,
  InstallmentPayment,
  InstallmentPayload,
  InstallmentOut,
  PaymentDestination,
} from '../types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

export const apiErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(', ')
    }
    if (!error.response) return 'Não foi possível conectar à API. Confira se o backend está ativo.'
  }
  return 'Ocorreu um erro inesperado. Tente novamente.'
}

export const debtsApi = {
  list: async () => (await api.get<Debt[]>('/debts')).data,
  get: async (id: number) => (await api.get<Debt>(`/debts/${id}`)).data,
  create: async (payload: DebtPayload) => (await api.post<Debt>('/debts', payload)).data,
  update: async (id: number, payload: DebtPayload) => (await api.put<Debt>(`/debts/${id}`, payload)).data,
  remove: (id: number) => api.delete(`/debts/${id}`),
}

export const categoriesApi = {
  list: async () => (await api.get<Category[]>('/categories')).data,
  get: async (id: number) => (await api.get<Category>(`/categories/${id}`)).data,
  create: async (name: string) => (await api.post<Category>('/categories', { name })).data,
  update: async (id: number, name: string) => (await api.put<Category>(`/categories/${id}`, { name })).data,
  remove: (id: number) => api.delete(`/categories/${id}`),
}

export const destinationsApi = {
  list: async () => (await api.get<PaymentDestination[]>('/payment-destinations')).data,
  get: async (id: number) => (await api.get<PaymentDestination>(`/payment-destinations/${id}`)).data,
  create: async (recipient_name: string, institution: string) =>
    (await api.post<PaymentDestination>('/payment-destinations', { recipient_name, institution })).data,
  update: async (id: number, recipient_name: string, institution: string) =>
    (await api.put<PaymentDestination>(`/payment-destinations/${id}`, { recipient_name, institution })).data,
  remove: (id: number) => api.delete(`/payment-destinations/${id}`),
}

export const installmentsApi = {
  list: async () => (await api.get<InstallmentPayment[]>('/installment-payments')).data,
  listMonth: async () => (await api.get<InstallmentOut[]>('/installments')).data,
  get: async (id: number) => (await api.get<InstallmentPayment>(`/installment-payments/${id}`)).data,
  create: async (payload: InstallmentPayload) => (await api.post<InstallmentPayment>('/installment-payments', payload)).data,
  update: async (id: number, payload: InstallmentPayload) =>
    (await api.put<InstallmentPayment>(`/installment-payments/${id}`, payload)).data,
  remove: (id: number) => api.delete(`/installment-payments/${id}`),
}
