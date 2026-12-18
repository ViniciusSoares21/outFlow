export interface MesAnoAtual {
  numberMonth: number;      // 1 a 12
  monthFormatted: string;   // "01" a "12"
  nameMonth: string;        // ex.: "dezembro"
  year: number;            // ex.: 2026
  keyYearMonth: string;    // ex.: "2026-12" (ideal para inputs <input type="month" />)
  rotulo: string;         // ex.: "dezembro de 2026"
}

export function getMesAnoAtual(
  data: Date = new Date(),
  locale: string = 'pt-BR'
): MesAnoAtual {
  const numberMonth = data.getMonth() + 1;
  const year = data.getFullYear();

  const nameMonth = new Intl.DateTimeFormat(locale, { month: 'long' }).format(data);
  const rotulo = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(data);

  return {
    numberMonth,
    monthFormatted: String(numberMonth).padStart(2, '0'),
    nameMonth,
    year: year,
    keyYearMonth: `${year}-${String(numberMonth).padStart(2, '0')}`,
    rotulo,
  };
}
