import { StyleSheet, Text, View } from 'react-native';

import type { Transacao } from '@/contexts/FinancasContext';
import { formatarData, formatarMoeda } from '@/utils/formatadores';

const CORES = {
  texto: '#172033',
  secundario: '#738094',
  receita: '#16845B',
  despesa: '#C44D55',
  fundoReceita: '#E8F6EF',
  fundoDespesa: '#FCEDEE',
  linha: '#EEF1F5',
};

export function TransacaoItem({ transacao }: { transacao: Transacao }) {
  const receita = transacao.tipo === 'receita';

  return (
    <View style={styles.container}>
      <View style={[styles.indicador, { backgroundColor: receita ? CORES.fundoReceita : CORES.fundoDespesa }]}>
        <Text style={[styles.indicadorTexto, { color: receita ? CORES.receita : CORES.despesa }]}>
          {receita ? '+' : '−'}
        </Text>
      </View>
      <View style={styles.detalhes}>
        <Text numberOfLines={1} style={styles.descricao}>{transacao.descricao}</Text>
        <Text numberOfLines={1} style={styles.metadados}>{transacao.categoria} · {formatarData(transacao.data)}</Text>
      </View>
      <Text style={[styles.valor, { color: receita ? CORES.receita : CORES.texto }]}>
        {receita ? '+' : '−'}{formatarMoeda(transacao.valor)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: CORES.linha,
  },
  indicador: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicadorTexto: {
    fontSize: 23,
    lineHeight: 26,
    fontWeight: '700',
  },
  detalhes: {
    flex: 1,
    gap: 4,
  },
  descricao: {
    color: CORES.texto,
    fontSize: 15,
    fontWeight: '600',
  },
  metadados: {
    color: CORES.secundario,
    fontSize: 12,
  },
  valor: {
    maxWidth: 140,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
});
