import type { Transacao } from '@/contexts/FinancasContext';

export interface ResumoMensal {
  chave: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

export function chaveMesAtual(data = new Date()): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${data.getFullYear()}-${mes}`;
}

export function formatarMes(chave: string): string {
  const [ano, mes] = chave.split('-').map(Number);
  if (!Number.isInteger(ano) || !Number.isInteger(mes) || mes < 1 || mes > 12) return chave;

  const nome = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' }).format(
    new Date(ano, mes - 1, 1, 12)
  );
  return nome.charAt(0).toLocaleUpperCase('pt-PT') + nome.slice(1);
}

export function calcularResumosMensais(transacoes: readonly Transacao[]): ResumoMensal[] {
  const totais = new Map<string, { receitas: number; despesas: number }>();

  for (const transacao of transacoes) {
    const chave = transacao.data.slice(0, 7);
    const atual = totais.get(chave) ?? { receitas: 0, despesas: 0 };
    if (transacao.tipo === 'receita') atual.receitas += transacao.valor;
    else atual.despesas += transacao.valor;
    totais.set(chave, atual);
  }

  return Array.from(totais, ([chave, valores]) => ({
    chave,
    receitas: valores.receitas,
    despesas: valores.despesas,
    saldo: valores.receitas - valores.despesas,
  })).sort((a, b) => b.chave.localeCompare(a.chave));
}
