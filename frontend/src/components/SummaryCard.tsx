type SummaryCardProps = {
  title: string;
  value: string;
  description: string;
  descriptionClassName?: string;
};

const SummaryCard = ({ title, value, description, descriptionClassName }: SummaryCardProps) => (
  <article className="flex flex-col gap-2 p-2 w-sm h-32 bg-white border border-gray-300 rounded-xl shadow">
    <p className="text-xs text-gray-800">{title}</p>
    <p className="text-3xl font-extrabold text-gray-900">{value}</p>
    <p className={`text-xs ${descriptionClassName ?? "text-gray-500"}`}>{description}</p>
  </article>
);

export default SummaryCard;
