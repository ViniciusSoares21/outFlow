import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiErrorMessage, categoriesApi, debtsApi, destinationsApi } from "../lib/api";
import type { Category, DebtPayload, PaymentDestination } from "../types";

const inputClassName =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

const labelClassName = "flex flex-col gap-1.5 text-sm font-medium text-gray-700";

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

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <section className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-semibold text-blue-700">Nova dívida</p>
            <h1 className="text-2xl font-bold text-gray-900">Cadastrar dívida</h1>
            <p className="mt-2 text-sm text-gray-500">
              Informe os dados da conta e como as parcelas serão organizadas.
            </p>
          </div>
          <Link to="/" className="text-sm font-medium text-gray-600 hover:text-blue-700">
            Voltar ao início
          </Link>
        </div>

        {loadError && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{loadError}</p>}
        {successMessage && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{successMessage}</p>}

        {!loadingReferences && !hasReferences && !loadError && (
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Cadastre pelo menos uma categoria e um destino de pagamento antes de criar uma dívida.
          </p>
        )}

        <form onSubmit={submit} className="space-y-6">
          <label className={labelClassName}>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClassName}>
              Valor total
              <div className="flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-200">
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
                    {destination.recipient_name} · {destination.institution}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="space-y-4 rounded-xl border border-violet-100 bg-violet-50/50 p-4 sm:p-5">
            <legend className="px-1 text-sm font-semibold text-gray-800">Parcelamento</legend>
            <p className="text-sm text-gray-600">
              As parcelas terão valores iguais, com ajuste de centavos. Os próximos vencimentos serão mensais.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClassName}>
                Quantidade de parcelas
                <input
                  className={inputClassName}
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  value={installmentCount}
                  onChange={(event) => setInstallmentCount(event.target.value)}
                  required
                />
              </label>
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
          </fieldset>

          {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              className="rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={saving || loadingReferences || !hasReferences}
            >
              {saving ? "Salvando…" : "Criar dívida"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default DebtCreate;
