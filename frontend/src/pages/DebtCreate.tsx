import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiErrorMessage, categoriesApi, debtsApi, destinationsApi } from "../lib/api";
import type { Category, DebtPayload, PaymentDestination } from "../types";

const inputClassName =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClassName = "flex flex-col gap-1.5 text-sm font-medium text-gray-700";

const cardClassName = "rounded-xl border border-gray-300 bg-white p-4 shadow";

const MIN_INSTALLMENT_CENTS = 1;

// Mesma regra de DebtCreate no backend. Compara em centavos inteiros para evitar erro de float.
function isTotalTooLow(total: number, count: number) {
  return Math.round(total * 100) < count * MIN_INSTALLMENT_CENTS;
}

function getTodayISO() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addMonths(date: string, offset: number) {
  const [year, month, day] = date.split("-").map(Number);
  const targetMonth = new Date(year, month - 1 + offset, 1);
  const lastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
  const dueDay = Math.min(day, lastDay);

  return `${targetMonth.getFullYear()}-${String(targetMonth.getMonth() + 1).padStart(2, "0")}-${String(dueDay).padStart(2, "0")}`;
}

const DebtCreate = () => {
  const today = getTodayISO();
  const [categories, setCategories] = useState<Category[]>([]);
  const [destinations, setDestinations] = useState<PaymentDestination[]>([]);
  const [loadingReferences, setLoadingReferences] = useState(true);
  const [saving, setSaving] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(today);
  const [categoryId, setCategoryId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [installmentCount, setInstallmentCount] = useState("1");
  const [firstDueDate, setFirstDueDate] = useState(today);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const loadReferences = async () => {
      try {
        const [categoryList, destinationList] = await Promise.all([
          categoriesApi.list(),
          destinationsApi.list(),
        ]);
        setCategories(categoryList);
        setDestinations(destinationList);
        setCategoryId(String(categoryList[0]?.id ?? ""));
        setDestinationId(String(destinationList[0]?.id ?? ""));
      } catch (error) {
        setLoadError(apiErrorMessage(error));
      } finally {
        setLoadingReferences(false);
      }
    };

    loadReferences();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const count = Number(installmentCount);
    const total = Number(amount);
    if (!Number.isInteger(count) || count < 1 || count > 120) {
      setFormError("A quantidade de parcelas deve ser entre 1 e 120.");
      return;
    }
    if (!Number.isFinite(total) || total <= 0) {
      setFormError("Informe um valor total maior que zero.");
      return;
    }
    if (isTotalTooLow(total, count)) return; // a mensagem já aparece junto do campo

    const payload: DebtPayload = {
      description: description.trim(),
      total_amount: total,
      purchase_date: purchaseDate,
      category_id: Number(categoryId),
      payment_destination_id: Number(destinationId),
      installment_count: count,
      due_dates: Array.from({ length: count }, (_, index) => addMonths(firstDueDate, index)),
    };

    setSaving(true);
    try {
      await debtsApi.create(payload);
      setSuccessMessage("Dívida criada com sucesso.");
      setDescription("");
      setAmount("");
      setPurchaseDate(getTodayISO());
      setCategoryId(String(categories[0]?.id ?? ""));
      setDestinationId(String(destinations[0]?.id ?? ""));
      setInstallmentCount("1");
      setFirstDueDate(getTodayISO());
    } catch (error) {
      setFormError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const hasReferences = categories.length > 0 && destinations.length > 0;
  const totalTooLow = Number(amount) > 0 && isTotalTooLow(Number(amount), Number(installmentCount));

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="mb-2">
        <div className="flex h-18 items-center justify-between bg-white p-4 shadow">
          <p className="text-xs font-semibold text-gray-700">FINANCIA+ / NOVA DÍVIDA</p>
          <Link
            to="/"
            className="group relative inline-flex items-center pb-1 text-sm font-medium text-gray-600 transition-colors hover:text-blue-500"
          >
            <span>VOLTAR AO INÍCIO</span>
            <span className="absolute bottom-0 left-0 h-[1.5px] w-full bg-gray-200" />
            <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-blue-500 transition-all duration-300 group-hover:w-full" />
          </Link>
        </div>
        <div className="flex flex-col p-4">
          <h1 className="text-2xl font-semibold text-gray-700">Cadastrar Dívida</h1>
          <p className="text-sm text-gray-500">Informe os dados da conta e como as parcelas serão organizadas</p>
        </div>
      </header>

      <form onSubmit={submit} className="space-y-4 px-4 pb-8">
        {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{loadError}</p>}
        {successMessage && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{successMessage}</p>}
        {!loadingReferences && !hasReferences && !loadError && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Cadastre pelo menos uma categoria e um destino de pagamento antes de criar uma dívida.
          </p>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-3">
          <section className={`${cardClassName} lg:col-span-2`}>
            <h2 className="font-semibold text-gray-600">Dados da dívida</h2>
            <p className="mt-1 text-xs text-gray-500">O que foi comprado e para quem vai o pagamento</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={`${labelClassName} sm:col-span-2`}>
                Descrição da dívida
                <input
                  className={inputClassName}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={255}
                  placeholder="Ex.: Compra de computador"
                  required
                />
              </label>

              <label className={labelClassName}>
                Valor total
                <div className="flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                  <span className="pl-3 text-sm text-gray-500">R$</span>
                  <input
                    className="w-full rounded-lg bg-transparent px-3 py-2 text-sm text-gray-900 outline-none"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0,00"
                    required
                  />
                </div>
              </label>

              <label className={labelClassName}>
                Data da compra
                <input
                  className={inputClassName}
                  type="date"
                  value={purchaseDate}
                  onChange={(event) => setPurchaseDate(event.target.value)}
                  required
                />
              </label>

              <label className={labelClassName}>
                Categoria
                <select
                  className={inputClassName}
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={loadingReferences || categories.length === 0}
                  required
                >
                  <option value="" disabled>Selecione uma categoria</option>
                  {categories.map((category) => (
                    <option value={category.id} key={category.id}>{category.name}</option>
                  ))}
                </select>
              </label>

              <label className={labelClassName}>
                Destino do pagamento
                <select
                  className={inputClassName}
                  value={destinationId}
                  onChange={(event) => setDestinationId(event.target.value)}
                  disabled={loadingReferences || destinations.length === 0}
                  required
                >
                  <option value="" disabled>Selecione um destino</option>
                  {destinations.map((destination) => (
                    <option value={destination.id} key={destination.id}>
                      {destination.recipient_name} - {destination.institution}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className={cardClassName}>
            <h2 className="font-semibold text-gray-600">Parcelamento</h2>
            <p className="mt-1 text-xs text-gray-500">Parcelas iguais e mensais, com ajuste de centavos</p>

            <div className="mt-4 grid gap-4">
              <label className={labelClassName}>
                Quantidade de parcelas
                <input
                  className={`${inputClassName} ${totalTooLow ? "border-red-400" : ""}`}
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  value={installmentCount}
                  onChange={(event) => setInstallmentCount(event.target.value)}
                  aria-invalid={totalTooLow}
                  aria-describedby={totalTooLow ? "installment-error" : undefined}
                  required
                />
              </label>
              {totalTooLow && (
                <p id="installment-error" role="alert" className="-mt-2 text-xs text-red-700">
                  O valor total é baixo demais para {installmentCount} parcelas. Cada parcela precisa ter pelo menos R$ 0,01.
                </p>
              )}

              <label className={labelClassName}>
                Vencimento da primeira parcela
                <input
                  className={inputClassName}
                  type="date"
                  value={firstDueDate}
                  onChange={(event) => setFirstDueDate(event.target.value)}
                  required
                />
              </label>
            </div>
          </section>
        </div>

        {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</p>}

        <div className="flex gap-4">
          <button
            className="inline-flex h-10.5 items-center justify-center rounded-xl bg-blue-950 px-5 text-sm text-white transition-colors hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={saving || loadingReferences || !hasReferences || totalTooLow}
          >
            {saving ? "Salvando…" : "Criar Dívida"}
          </button>
          <Link
            to="/"
            className="inline-flex h-10.5 items-center justify-center rounded-xl border border-gray-300 bg-white px-5 text-sm text-gray-700 transition-colors hover:text-blue-500"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
};

export default DebtCreate;
