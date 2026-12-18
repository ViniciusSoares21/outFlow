import { installmentsApi } from "../lib/api";
import { useEffect, useState } from "react";
import { getMesAnoAtual } from "../utils/date";
import SummaryCard from "../components/SummaryCard";
import type { InstallmentOut } from "../types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const Home = () => {
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [totalPaidAmount, setTotalPaidAmount] = useState<number>(0);
  const [installmentsMonth, setInstallmentsMonth] = useState<InstallmentOut[]>([]); // Replace 'any' with the appropriate type if available
  const revenue = 3000; // Example revenue value, replace with actual data if available
  const { rotulo, nameMonth } = getMesAnoAtual();

  useEffect(() => {
    const fetchInstallments = async () => {
      try {
        const inst = await installmentsApi.listMonth();
        const total = inst.reduce((sum, installment) => sum + parseFloat(installment.amount), 0);
        const totalPaid = inst
          .filter((i) => i.status === 'paid')
          .reduce((sum, installment) => sum + parseFloat(installment.amount), 0);
        setTotalAmount(total);
        setTotalPaidAmount(totalPaid);
        setInstallmentsMonth(inst);
        console.log("Fetched installments for the month:", inst);
      } catch (error) {
        console.error("Error fetching installments month:", error);
      }
    };

    fetchInstallments();
  }, []);

  const cards = [
    {
      title: "Receitas Previstas",
      value: currencyFormatter.format(revenue),
      description: rotulo,
    },
    {
      title: "Dinheiro Comprometido",
      value: currencyFormatter.format(totalAmount),
      description: "Parcelas que vencem no mês",
    },
    {
      title: "Já Pago",
      value: currencyFormatter.format(totalPaidAmount),
      description: "Parcelas pagas",
      descriptionClassName: "text-green-600",
    },
    {
      title: "Livre Projetado",
      value: currencyFormatter.format(revenue - totalAmount),
      description: "Pagamentos confirmados",
    },
  ];

  return (
    <main className="bg-slate-100 min-h-screen p-4">
      <div className="flex gap-4">
        {cards.map((card) => (
          <SummaryCard key={card.title} {...card} />
        ))}
      </div>
      <div className="mt-10 border border-gray-300 p-4 bg-white rounded-xl shadow">
        <h4 className="font-semibold text-gray-600">Contas de {nameMonth}</h4>
        {installmentsMonth.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-gray-200 mt-2">
          <table className="min-w-full table-auto border-collapse border-gray-300 bg-white text-left text-sm text-gray-700s">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
              <tr className="bg-gray-100">
                <th className="border-gray-300 p-2">Descrição</th>
                <th className="border-gray-300 p-2">Destino</th>
                <th className="border-gray-300 p-2">Vencimento</th>
                <th className="border-gray-300 p-2">Valor</th>
                <th className="border-gray-300 p-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300">
              {installmentsMonth.map((installment) => (
                <tr key={installment.id}>
                  <td className="p-2 text-gray-500">{installment.debt.description}</td>
                  <td className="p-2 text-gray-500">{installment.debt.payment_destination.recipient_name} - {installment.debt.payment_destination.institution}</td>
                  <td className="p-2 text-gray-500">{installment.due_date}</td>
                  <td className="p-2 text-gray-500">{currencyFormatter.format(parseFloat(installment.amount))}</td>
                  <td className="p-2 text-gray-500">{installment.status === 'paid' ? 'Pago' : installment.status === 'overdue' ? 'Atrasado' : 'Pendente'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        ) : (
          <p>Nenhuma conta encontrada para este mês.</p>
        )}
      </div>
    </main>
  );
};

export default Home;
