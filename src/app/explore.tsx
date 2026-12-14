import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatePickerField } from '@/components/DatePickerField';
import { TransacaoItem } from '@/components/financas/TransacaoItem';
import { useFinancas, type Transacao } from '@/contexts/FinancasContext';
import { calcularResumosMensais, formatarMes } from '@/utils/resumosMensais';
import { formatarMoeda } from '@/utils/formatadores';

type FiltroTipo = 'todos' | 'receitas' | 'despesas';

const CORES = {
  fundo: '#F5F7FA',
  cartao: '#FFFFFF',
  texto: '#172033',
  secundario: '#738094',
  primario: '#2678C8',
  receita: '#16845B',
  despesa: '#C44D55',
  trilho: '#EAF0F6',
  linha: '#E4E9F0',
};

const OPCOES_TIPO: { valor: FiltroTipo; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Tudo' },
  { valor: 'receitas', rotulo: 'Receitas' },
  { valor: 'despesas', rotulo: 'Despesas' },
];

export default function HistoricoScreen() {
  const { transacoes, carregando } = useFinancas();
  const [pesquisa, setPesquisa] = useState('');
  const [tipo, setTipo] = useState<FiltroTipo>('todos');
  const [categoria, setCategoria] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const categorias = useMemo(
    () => Array.from(new Set(transacoes.map((transacao) => transacao.categoria))).sort((a, b) => a.localeCompare(b, 'pt-PT')),
    [transacoes]
  );
  const intervaloInvalido = Boolean(dataInicio && dataFim && dataInicio > dataFim);

  const filtradas = useMemo(() => {
    if (intervaloInvalido) return [];
    const termo = pesquisa.trim().toLocaleLowerCase('pt-PT');
    return transacoes.filter((transacao) => {
      const correspondeTipo = tipo === 'todos' || transacao.tipo === (tipo === 'receitas' ? 'receita' : 'despesa');
      const correspondeCategoria = !categoria || transacao.categoria === categoria;
      const correspondeData = (!dataInicio || transacao.data >= dataInicio) && (!dataFim || transacao.data <= dataFim);
      const correspondePesquisa = !termo || `${transacao.descricao} ${transacao.categoria} ${transacao.tipo}`.toLocaleLowerCase('pt-PT').includes(termo);
      return correspondeTipo && correspondeCategoria && correspondeData && correspondePesquisa;
    });
  }, [transacoes, pesquisa, tipo, categoria, dataInicio, dataFim, intervaloInvalido]);

  const totaisFiltrados = useMemo(() => filtradas.reduce(
    (totais, transacao) => {
      if (transacao.tipo === 'receita') totais.receitas += transacao.valor;
      else totais.despesas += transacao.valor;
      return totais;
    },
    { receitas: 0, despesas: 0 }
  ), [filtradas]);
  const saldoFiltrado = totaisFiltrados.receitas - totaisFiltrados.despesas;

  const despesasPorCategoria = useMemo(() => {
    const totais = new Map<string, number>();
    for (const transacao of filtradas) {
      if (transacao.tipo === 'despesa') {
        totais.set(transacao.categoria, (totais.get(transacao.categoria) ?? 0) + transacao.valor);
      }
    }
    return Array.from(totais, ([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor);
  }, [filtradas]);

  const gruposMensais = useMemo(() => {
    const grupos = new Map<string, Transacao[]>();
    for (const transacao of filtradas) {
      const chave = transacao.data.slice(0, 7);
      const movimentos = grupos.get(chave) ?? [];
      movimentos.push(transacao);
      grupos.set(chave, movimentos);
    }
    return Array.from(grupos, ([chave, movimentos]) => ({
      chave,
      movimentos,
      resumo: calcularResumosMensais(movimentos)[0],
    })).sort((a, b) => b.chave.localeCompare(a.chave));
  }, [filtradas]);

  function limparFiltros() {
    setPesquisa('');
    setTipo('todos');
    setCategoria('');
    setDataInicio('');
    setDataFim('');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <Text style={styles.titulo}>Histórico</Text>
          <Text style={styles.subtitulo}>Pesquise receitas e despesas, filtre por categoria e data e acompanhe o que entrou e saiu.</Text>
        </View>

        <View style={styles.cartaoFiltros}>
          <View style={styles.tituloFiltrosLinha}>
            <View>
              <Text style={styles.tituloCartao}>Pesquisar movimentos</Text>
              <Text style={styles.subtituloCartao}>Os resultados e totais actualizam-se com os filtros.</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={limparFiltros} hitSlop={8}>
              <Text style={styles.limpar}>Limpar</Text>
            </Pressable>
          </View>

          <TextInput
            accessibilityLabel="Pesquisar por descrição ou categoria"
            autoCapitalize="none"
            clearButtonMode="while-editing"
            onChangeText={setPesquisa}
            placeholder="Descrição, categoria ou tipo"
            placeholderTextColor={CORES.secundario}
            returnKeyType="search"
            style={styles.inputPesquisa}
            value={pesquisa}
          />

          <Text style={styles.rotuloCampo}>Tipo de movimento</Text>
          <View style={styles.seletorTipo}>
            {OPCOES_TIPO.map((opcao) => {
              const selecionada = tipo === opcao.valor;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                  key={opcao.valor}
                  onPress={() => setTipo(opcao.valor)}
                  style={[styles.opcaoTipo, selecionada && styles.opcaoTipoSelecionada]}>
                  <Text style={[styles.textoOpcaoTipo, selecionada && styles.textoOpcaoTipoSelecionada]}>{opcao.rotulo}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.rotuloCampo}>Categoria</Text>
          <View style={styles.chipsCategoria}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: !categoria }}
              onPress={() => setCategoria('')}
              style={[styles.chip, !categoria && styles.chipSelecionado]}>
              <Text style={[styles.textoChip, !categoria && styles.textoChipSelecionado]}>Todas</Text>
            </Pressable>
            {categorias.map((item) => {
              const selecionada = categoria === item;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                  key={item}
                  onPress={() => setCategoria(selecionada ? '' : item)}
                  style={[styles.chip, selecionada && styles.chipSelecionado]}>
                  <Text style={[styles.textoChip, selecionada && styles.textoChipSelecionado]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.rotuloCampo}>Período (opcional)</Text>
          <View style={styles.linhaDatas}>
            <View style={styles.campoData}>
              <Text style={styles.rotuloData}>De</Text>
              <DatePickerField value={dataInicio} onChange={setDataInicio} placeholder="Qualquer data" />
            </View>
            <View style={styles.campoData}>
              <Text style={styles.rotuloData}>Até</Text>
              <DatePickerField value={dataFim} onChange={setDataFim} placeholder="Qualquer data" />
            </View>
          </View>
          {intervaloInvalido && <Text accessibilityLiveRegion="polite" style={styles.avisoIntervalo}>A data inicial deve ser anterior ou igual à data final.</Text>}
        </View>

        <View style={styles.resumos}>
          <View style={styles.cartaoResumo}>
            <Text style={styles.rotuloResumo}>Entrou</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorResumo, { color: CORES.receita }]}>{formatarMoeda(totaisFiltrados.receitas)}</Text>
          </View>
          <View style={styles.cartaoResumo}>
            <Text style={styles.rotuloResumo}>Saiu</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorResumo, { color: CORES.despesa }]}>{formatarMoeda(totaisFiltrados.despesas)}</Text>
          </View>
          <View style={styles.cartaoResumo}>
            <Text style={styles.rotuloResumo}>Restante</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorResumo, { color: CORES.primario }]}>{formatarMoeda(saldoFiltrado)}</Text>
          </View>
        </View>

        <View style={styles.cartaoGrafico}>
          <View style={styles.cabecalhoCartao}>
            <View style={styles.textoCabecalhoCartao}>
              <Text style={styles.tituloCartao}>Despesas por categoria</Text>
              <Text style={styles.subtituloCartao}>Considerando os filtros seleccionados</Text>
            </View>
            <View style={styles.iconeGrafico}><Text style={styles.iconeGraficoTexto}>▥</Text></View>
          </View>
          <Text style={styles.totalGrafico}>{formatarMoeda(totaisFiltrados.despesas)}</Text>
          {despesasPorCategoria.length === 0 ? (
            <Text style={styles.vazioGrafico}>Não há despesas correspondentes aos filtros seleccionados.</Text>
          ) : (
            <View style={styles.barras}>
              {despesasPorCategoria.map((item) => {
                const percentagem = totaisFiltrados.despesas > 0 ? (item.valor / totaisFiltrados.despesas) * 100 : 0;
                return (
                  <View key={item.nome} style={styles.linhaBarra}>
                    <View style={styles.rotulosBarra}>
                      <Text numberOfLines={1} style={styles.nomeCategoria}>{item.nome}</Text>
                      <Text style={styles.valorCategoria}>{formatarMoeda(item.valor)}</Text>
                    </View>
                    <View style={styles.trilho}>
                      <View style={[styles.preenchimento, { width: `${percentagem}%` }]} />
                    </View>
                    <Text style={styles.percentagem}>{Math.round(percentagem)}% das despesas filtradas</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.cabecalhoLista}>
          <View>
            <Text style={styles.tituloCartao}>Movimentos por mês</Text>
            <Text style={styles.subtituloCartao}>{filtradas.length} movimento{filtradas.length === 1 ? '' : 's'} encontrado{filtradas.length === 1 ? '' : 's'}</Text>
          </View>
          <Link href="/adicionar" asChild>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.botaoPequeno, pressed && styles.premido]}>
              <Text style={styles.textoBotaoPequeno}>+ Adicionar</Text>
            </Pressable>
          </Link>
        </View>

        {carregando ? (
          <View style={styles.cartaoLista}><Text style={styles.estadoLista}>A carregar o histórico…</Text></View>
        ) : gruposMensais.length === 0 ? (
          <View style={styles.cartaoLista}>
            <View style={styles.estadoLista}>
              <Text style={styles.tituloVazio}>Sem resultados</Text>
              <Text style={styles.textoVazio}>Altere os filtros ou registe uma nova receita ou despesa.</Text>
            </View>
          </View>
        ) : (
          gruposMensais.map((grupo) => (
            <View key={grupo.chave} style={styles.cartaoGrupo}>
              <View style={styles.cabecalhoGrupo}>
                <View style={styles.tituloGrupoArea}>
                  <Text style={styles.tituloGrupo}>{formatarMes(grupo.chave)}</Text>
                  <Text style={styles.contagemGrupo}>{grupo.movimentos.length} movimento{grupo.movimentos.length === 1 ? '' : 's'}</Text>
                </View>
                <View style={styles.saldoGrupo}>
                  <Text style={styles.rotuloSaldoGrupo}>Saldo do mês</Text>
                  <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorSaldoGrupo, { color: grupo.resumo.saldo >= 0 ? CORES.receita : CORES.despesa }]}>{formatarMoeda(grupo.resumo.saldo)}</Text>
                </View>
              </View>
              <View style={styles.totaisGrupo}>
                <Text style={styles.totalGrupoReceitas}>Entrou {formatarMoeda(grupo.resumo.receitas)}</Text>
                <Text style={styles.totalGrupoDespesas}>Saiu {formatarMoeda(grupo.resumo.despesas)}</Text>
              </View>
              <View style={styles.listaGrupo}>
                {grupo.movimentos.map((transacao) => <TransacaoItem key={transacao.id} transacao={transacao} />)}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CORES.fundo },
  conteudo: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: Platform.OS === 'web' ? 110 : 30, gap: 16 },
  cabecalho: { gap: 5, paddingBottom: 2 },
  titulo: { color: CORES.texto, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: CORES.secundario, fontSize: 13, lineHeight: 19 },
  cartaoFiltros: { backgroundColor: CORES.cartao, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EEF1F5', gap: 10 },
  tituloFiltrosLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 2 },
  tituloCartao: { color: CORES.texto, fontSize: 16, fontWeight: '800' },
  subtituloCartao: { color: CORES.secundario, fontSize: 11, lineHeight: 16, marginTop: 4 },
  limpar: { color: CORES.primario, fontSize: 12, fontWeight: '800' },
  inputPesquisa: { minHeight: 48, paddingHorizontal: 13, borderWidth: 1, borderColor: CORES.linha, borderRadius: 13, backgroundColor: '#FFFFFF', color: CORES.texto, fontSize: 14 },
  rotuloCampo: { color: CORES.texto, fontSize: 12, fontWeight: '700', marginTop: 4 },
  seletorTipo: { flexDirection: 'row', gap: 8 },
  opcaoTipo: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: CORES.linha, borderRadius: 12, backgroundColor: '#FFFFFF' },
  opcaoTipoSelecionada: { borderColor: CORES.primario, backgroundColor: '#EAF3FC' },
  textoOpcaoTipo: { color: CORES.secundario, fontSize: 12, fontWeight: '700' },
  textoOpcaoTipoSelecionada: { color: CORES.primario },
  chipsCategoria: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { minHeight: 34, justifyContent: 'center', paddingVertical: 7, paddingHorizontal: 11, borderRadius: 99, borderWidth: 1, borderColor: CORES.linha, backgroundColor: '#FFFFFF' },
  chipSelecionado: { borderColor: CORES.primario, backgroundColor: '#EAF3FC' },
  textoChip: { color: CORES.secundario, fontSize: 11, fontWeight: '600' },
  textoChipSelecionado: { color: CORES.primario, fontWeight: '800' },
  linhaDatas: { flexDirection: 'row', gap: 9 },
  campoData: { flex: 1, minWidth: 0, gap: 5 },
  rotuloData: { color: CORES.secundario, fontSize: 11, fontWeight: '600' },
  avisoIntervalo: { color: CORES.despesa, fontSize: 11, lineHeight: 16 },
  resumos: { flexDirection: 'row', gap: 8 },
  cartaoResumo: { flex: 1, minWidth: 0, backgroundColor: CORES.cartao, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#EEF1F5' },
  rotuloResumo: { color: CORES.secundario, fontSize: 10, fontWeight: '600' },
  valorResumo: { fontSize: 13, fontWeight: '800', marginTop: 7 },
  cartaoGrafico: { backgroundColor: CORES.cartao, borderRadius: 20, padding: 17, borderWidth: 1, borderColor: '#EEF1F5' },
  cabecalhoCartao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  textoCabecalhoCartao: { flex: 1 },
  iconeGrafico: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF3FC', alignItems: 'center', justifyContent: 'center' },
  iconeGraficoTexto: { color: CORES.primario, fontSize: 22, fontWeight: '700' },
  totalGrafico: { color: CORES.despesa, fontSize: 22, fontWeight: '800', marginTop: 16, marginBottom: 6 },
  vazioGrafico: { color: CORES.secundario, fontSize: 12, lineHeight: 18, paddingVertical: 12 },
  barras: { gap: 14, marginTop: 8 },
  linhaBarra: { gap: 6 },
  rotulosBarra: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  nomeCategoria: { flex: 1, color: CORES.texto, fontSize: 12, fontWeight: '700' },
  valorCategoria: { color: CORES.texto, fontSize: 11, fontWeight: '700' },
  trilho: { height: 8, borderRadius: 99, overflow: 'hidden', backgroundColor: CORES.trilho },
  preenchimento: { height: '100%', minWidth: 4, borderRadius: 99, backgroundColor: CORES.primario },
  percentagem: { color: CORES.secundario, fontSize: 10 },
  cabecalhoLista: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2 },
  botaoPequeno: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: '#EAF3FC' },
  textoBotaoPequeno: { color: CORES.primario, fontSize: 12, fontWeight: '800' },
  premido: { opacity: 0.8 },
  cartaoLista: { backgroundColor: CORES.cartao, borderRadius: 20, paddingHorizontal: 16, borderWidth: 1, borderColor: '#EEF1F5' },
  cartaoGrupo: { backgroundColor: CORES.cartao, borderRadius: 20, paddingHorizontal: 16, paddingTop: 15, paddingBottom: 4, borderWidth: 1, borderColor: '#EEF1F5' },
  cabecalhoGrupo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  tituloGrupoArea: { flex: 1, minWidth: 0, gap: 4 },
  tituloGrupo: { color: CORES.texto, fontSize: 16, fontWeight: '800', textTransform: 'capitalize' },
  contagemGrupo: { color: CORES.secundario, fontSize: 10 },
  saldoGrupo: { width: 115, alignItems: 'flex-end', gap: 4 },
  rotuloSaldoGrupo: { color: CORES.secundario, fontSize: 10 },
  valorSaldoGrupo: { fontSize: 12, fontWeight: '800' },
  totaisGrupo: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 12, paddingBottom: 4 },
  totalGrupoReceitas: { color: CORES.receita, fontSize: 10, fontWeight: '700' },
  totalGrupoDespesas: { color: CORES.despesa, fontSize: 10, fontWeight: '700' },
  listaGrupo: { borderTopWidth: 1, borderTopColor: '#EEF1F5', marginTop: 5 },
  estadoLista: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 16 },
  tituloVazio: { color: CORES.texto, fontSize: 15, fontWeight: '700' },
  textoVazio: { color: CORES.secundario, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
