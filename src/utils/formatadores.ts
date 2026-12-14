// Formatar valores para FCFA (ex: 150000 -> "150.000 FCFA")
export const formatarMoeda = (valor: number) => {
  return new Intl.NumberFormat('pt-GW', {
    style: 'currency',
    currency: 'XOF',
  }).format(valor).replace('XOF', 'FCFA');
};

// Formatar data (ex: "2024-05-20" -> "20/05/2024")
export const formatarData = (data: string) => {
  if (!data) return '';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
};