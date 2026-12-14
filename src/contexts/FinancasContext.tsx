import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type TipoTransacao = 'receita' | 'despesa';

export interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoria: string;
  data: string;
}

export type NovaTransacao = Omit<Transacao, 'id'>;

interface FinancasContextData {
  transacoes: Transacao[];
  saldo: number;
  totalReceitas: number;
  totalDespesas: number;
  nome: string | null;
  carregando: boolean;
  erroArmazenamento: string | null;
  adicionarTransacao: (transacao: NovaTransacao) => Promise<void>;
  removerTransacao: (id: string) => Promise<void>;
  guardarNome: (nome: string) => Promise<void>;
}

const CHAVE_ARMAZENAMENTO = '@financas_transacoes';
const CHAVE_NOME = '@financas_nome';
const FinancasContext = createContext<FinancasContextData | null>(null);

function dataValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const dataConvertida = new Date(ano, mes - 1, dia);
  return (
    dataConvertida.getFullYear() === ano &&
    dataConvertida.getMonth() === mes - 1 &&
    dataConvertida.getDate() === dia
  );
}

function normalizarTransacoes(dados: unknown): Transacao[] {
  if (!Array.isArray(dados)) {
    throw new Error('O formato dos dados guardados não é válido.');
  }

  return dados.flatMap((item: unknown) => {
    if (typeof item !== 'object' || item === null) return [];
    const registo = item as Record<string, unknown>;
    const valor = Number(registo.valor);
    const tipo = registo.tipo;
    const descricao = typeof registo.descricao === 'string' ? registo.descricao.trim() : '';
    const categoria = typeof registo.categoria === 'string' ? registo.categoria.trim() : '';
    const data = typeof registo.data === 'string' ? registo.data : '';

    const tipoNormalizado: TipoTransacao | null = tipo === 'receita' ? 'receita' : tipo === 'despesa' ? 'despesa' : null;
    if (
      !Number.isSafeInteger(valor) ||
      valor <= 0 ||
      tipoNormalizado === null ||
      !descricao ||
      !categoria ||
      !dataValida(data)
    ) {
      return [];
    }

    return [{
      id: typeof registo.id === 'string' && registo.id ? registo.id : criarId(),
      descricao,
      valor,
      tipo: tipoNormalizado,
      categoria,
      data,
    }];
  }).sort((a, b) => b.data.localeCompare(a.data));
}

function criarId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function validarNovaTransacao(transacao: NovaTransacao): void {
  if (!transacao.descricao.trim() || transacao.descricao.trim().length > 70) {
    throw new Error('A descrição deve ter entre 1 e 70 caracteres.');
  }
  if (!Number.isSafeInteger(transacao.valor) || transacao.valor <= 0) {
    throw new Error('O valor deve ser um montante inteiro positivo em FCFA.');
  }
  if (transacao.tipo !== 'receita' && transacao.tipo !== 'despesa') {
    throw new Error('Selecione receita ou despesa.');
  }
  if (!transacao.categoria.trim()) {
    throw new Error('Selecione uma categoria.');
  }
  if (!dataValida(transacao.data)) {
    throw new Error('Indique uma data válida no formato AAAA-MM-DD.');
  }
}

export function FinancasProvider({ children }: { children: ReactNode }) {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [nome, setNome] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroArmazenamento, setErroArmazenamento] = useState<string | null>(null);
  const transacoesRef = useRef<Transacao[]>([]);
  const carregamentoConcluidoRef = useRef(false);
  const armazenamentoDisponivelRef = useRef(false);
  const filaGravacaoRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const [guardado, nomeGuardado] = await Promise.all([
          AsyncStorage.getItem(CHAVE_ARMAZENAMENTO),
          AsyncStorage.getItem(CHAVE_NOME),
        ]);
        const carregadas = guardado === null ? [] : normalizarTransacoes(JSON.parse(guardado));
        if (!ativo) return;
        transacoesRef.current = carregadas;
        setTransacoes(carregadas);
        setNome(nomeGuardado?.trim().replace(/\s+/g, ' ') || null);
        armazenamentoDisponivelRef.current = true;
      } catch {
        if (!ativo) return;
        armazenamentoDisponivelRef.current = false;
        setErroArmazenamento(
          'Não foi possível ler os dados locais. O conteúdo existente foi preservado; novas alterações não serão gravadas até o armazenamento voltar a estar disponível.'
        );
      } finally {
        if (ativo) {
          carregamentoConcluidoRef.current = true;
          setCarregando(false);
        }
      }
    }

    void carregarDados();
    return () => {
      ativo = false;
    };
  }, []);

  const atualizarTransacoes = useCallback(
    (alterar: (atuais: Transacao[]) => Transacao[]): Promise<void> => {
      const operacao = filaGravacaoRef.current.then(async () => {
        if (!carregamentoConcluidoRef.current) {
          throw new Error('Aguarde pelo carregamento dos dados.');
        }
        if (!armazenamentoDisponivelRef.current) {
          throw new Error('O armazenamento local não está disponível. Tente novamente mais tarde.');
        }

        const atualizadas = alterar(transacoesRef.current);
        await AsyncStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(atualizadas));
        transacoesRef.current = atualizadas;
        setTransacoes(atualizadas);
        setErroArmazenamento(null);
      });

      filaGravacaoRef.current = operacao.catch(() => undefined);
      return operacao;
    },
    []
  );

  const adicionarTransacao = useCallback(
    async (nova: NovaTransacao) => {
      validarNovaTransacao(nova);
      const transacao: Transacao = {
        ...nova,
        descricao: nova.descricao.trim(),
        categoria: nova.categoria.trim(),
        id: criarId(),
      };
      await atualizarTransacoes((atuais) => [transacao, ...atuais]);
    },
    [atualizarTransacoes]
  );

  const removerTransacao = useCallback(
    async (id: string) => {
      await atualizarTransacoes((atuais) => atuais.filter((transacao) => transacao.id !== id));
    },
    [atualizarTransacoes]
  );

  const guardarNome = useCallback(async (nomeNovo: string) => {
    const nomeLimpo = nomeNovo.trim().replace(/\s+/g, ' ');
    if (nomeLimpo.length < 2 || nomeLimpo.length > 50) {
      throw new Error('O nome deve ter entre 2 e 50 caracteres.');
    }
    if (!carregamentoConcluidoRef.current) {
      throw new Error('Aguarde pelo carregamento dos dados.');
    }
    if (!armazenamentoDisponivelRef.current) {
      throw new Error('O armazenamento local não está disponível. Tente novamente mais tarde.');
    }

    try {
      await AsyncStorage.setItem(CHAVE_NOME, nomeLimpo);
      setNome(nomeLimpo);
      setErroArmazenamento(null);
    } catch {
      setErroArmazenamento('Não foi possível guardar o nome no armazenamento local.');
      throw new Error('Não foi possível guardar o nome. Tente novamente.');
    }
  }, []);

  const totais = useMemo(() => {
    const totalReceitas = transacoes.reduce(
      (total, transacao) => total + (transacao.tipo === 'receita' ? transacao.valor : 0),
      0
    );
    const totalDespesas = transacoes.reduce(
      (total, transacao) => total + (transacao.tipo === 'despesa' ? transacao.valor : 0),
      0
    );

    return { totalReceitas, totalDespesas, saldo: totalReceitas - totalDespesas };
  }, [transacoes]);

  const valorContexto = useMemo(
    () => ({
      transacoes,
      nome,
      ...totais,
      carregando,
      erroArmazenamento,
      adicionarTransacao,
      removerTransacao,
      guardarNome,
    }),
    [transacoes, nome, totais, carregando, erroArmazenamento, adicionarTransacao, removerTransacao, guardarNome]
  );

  return <FinancasContext.Provider value={valorContexto}>{children}</FinancasContext.Provider>;
}

export function useFinancas(): FinancasContextData {
  const contexto = useContext(FinancasContext);
  if (!contexto) {
    throw new Error('useFinancas deve ser usado dentro de FinancasProvider.');
  }
  return contexto;
}
