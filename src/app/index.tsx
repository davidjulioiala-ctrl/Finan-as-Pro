import { Link } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransacaoItem } from '@/components/financas/TransacaoItem';
import { useFinancas } from '@/contexts/FinancasContext';
import { formatarMes, calcularResumosMensais, chaveMesAtual } from '@/utils/resumosMensais';
import { formatarMoeda } from '@/utils/formatadores';

const CORES = {
  fundo: '#F5F7FA',
  cartao: '#FFFFFF',
  texto: '#172033',
  secundario: '#738094',
  primario: '#2678C8',
  primarioEscuro: '#185A9D',
  receita: '#16845B',
  despesa: '#C44D55',
};

export default function HomeScreen() {
  const { transacoes, nome, saldo, totalReceitas, totalDespesas, carregando, erroArmazenamento } = useFinancas();
  const recentes = transacoes.slice(0, 4);
  const resumosMensais = calcularResumosMensais(transacoes);
  const mesAtual = resumosMensais.find((resumo) => resumo.chave === chaveMesAtual());
  const maiorDespesa = resumosMensais.reduce<typeof resumosMensais[number] | null>(
    (maior, resumo) => resumo.despesas > 0 && (!maior || resumo.despesas > maior.despesas) ? resumo : maior,
    null
  );
  const maiorReceita = resumosMensais.reduce<typeof resumosMensais[number] | null>(
    (maior, resumo) => resumo.receitas > 0 && (!maior || resumo.receitas > maior.receitas) ? resumo : maior,
    null
  );
  const iniciais = nome?.split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0).toLocaleUpperCase('pt-PT')).join('') || 'FP';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <View style={styles.textoCabecalho}>
            <Text style={styles.marca}>FinançasPro</Text>
            <Text style={styles.subtitulo}>{nome ? `Olá, ${nome}. Vamos organizar as suas finanças.` : 'O seu dinheiro, mais organizado.'}</Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarTexto}>{iniciais}</Text></View>
        </View>

        {!!erroArmazenamento && <Text style={styles.aviso}>{erroArmazenamento}</Text>}

        <View style={styles.cartaoSaldo}>
          <Text style={styles.rotuloSaldo}>Saldo disponível</Text>
          {carregando ? (
            <ActivityIndicator color="#FFFFFF" style={styles.carregador} />
          ) : (
            <Text adjustsFontSizeToFit numberOfLines={1} style={styles.valorSaldo}>{formatarMoeda(saldo)}</Text>
          )}
          <Text style={styles.notaSaldo}>Total que entrou menos total que saiu</Text>
          <Link href="/adicionar" asChild>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.botaoAdicionar, pressed && styles.premido]}>
              <Text style={styles.sinalMais}>+</Text>
              <Text style={styles.textoBotaoAdicionar}>Nova transação</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.resumos}>
          <View style={styles.cartaoResumo}>
            <Text style={styles.rotuloResumo}>Total de receitas</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorResumo, { color: CORES.receita }]}>{formatarMoeda(totalReceitas)}</Text>
          </View>
          <View style={styles.cartaoResumo}>
            <Text style={styles.rotuloResumo}>Total de despesas</Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorResumo, { color: CORES.despesa }]}>{formatarMoeda(totalDespesas)}</Text>
          </View>
        </View>

        <View style={styles.cartaoMes}>
          <View style={styles.cabecalhoCartao}>
            <View>
              <Text style={styles.tituloCartao}>Resumo do mês actual</Text>
              <Text style={styles.textoCartao}>{formatarMes(chaveMesAtual())}</Text>
            </View>
            <Text style={styles.iconeMes}>▦</Text>
          </View>
          <View style={styles.linhaTotaisMes}>
            <View style={styles.totalMes}>
              <Text style={styles.rotuloMes}>Entrou</Text>
              <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorMes, { color: CORES.receita }]}>{formatarMoeda(mesAtual?.receitas ?? 0)}</Text>
            </View>
            <View style={styles.totalMes}>
              <Text style={styles.rotuloMes}>Saiu</Text>
              <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorMes, { color: CORES.despesa }]}>{formatarMoeda(mesAtual?.despesas ?? 0)}</Text>
            </View>
            <View style={styles.totalMes}>
              <Text style={styles.rotuloMes}>Restante</Text>
              <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorMes, { color: CORES.primario }]}>{formatarMoeda(mesAtual?.saldo ?? 0)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.secaoRecordes}>
          <View>
            <Text style={styles.tituloSecao}>Destaques mensais</Text>
            <Text style={styles.textoSecao}>Compare os meses registados</Text>
          </View>
          <View style={styles.resumosRecordes}>
            <View style={styles.cartaoRecorde}>
              <View style={[styles.marcadorRecorde, { backgroundColor: '#FCEDEE' }]}><Text style={{ color: CORES.despesa, fontWeight: '900' }}>↑</Text></View>
              <Text style={styles.rotuloRecorde}>Maior despesa</Text>
              {maiorDespesa ? (
                <>
                  <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorRecorde, { color: CORES.despesa }]}>{formatarMoeda(maiorDespesa.despesas)}</Text>
                  <Text numberOfLines={1} style={styles.mesRecorde}>{formatarMes(maiorDespesa.chave)}</Text>
                </>
              ) : <Text style={styles.semRecorde}>Sem despesas registadas</Text>}
            </View>
            <View style={styles.cartaoRecorde}>
              <View style={[styles.marcadorRecorde, { backgroundColor: '#E8F6EF' }]}><Text style={{ color: CORES.receita, fontWeight: '900' }}>↑</Text></View>
              <Text style={styles.rotuloRecorde}>Maior receita</Text>
              {maiorReceita ? (
                <>
                  <Text adjustsFontSizeToFit numberOfLines={1} style={[styles.valorRecorde, { color: CORES.receita }]}>{formatarMoeda(maiorReceita.receitas)}</Text>
                  <Text numberOfLines={1} style={styles.mesRecorde}>{formatarMes(maiorReceita.chave)}</Text>
                </>
              ) : <Text style={styles.semRecorde}>Sem receitas registadas</Text>}
            </View>
          </View>
        </View>

        <View style={styles.cabecalhoSecao}>
          <View>
            <Text style={styles.tituloSecao}>Movimentos recentes</Text>
            <Text style={styles.textoSecao}>As últimas transações registadas</Text>
          </View>
          <Link href="/explore" asChild>
            <Pressable accessibilityRole="link" hitSlop={10}><Text style={styles.verTudo}>Ver histórico</Text></Pressable>
          </Link>
        </View>

        <View style={styles.cartaoLista}>
          {carregando ? (
            <View style={styles.estado}><ActivityIndicator color={CORES.primario} /><Text style={styles.textoEstado}>A carregar os dados…</Text></View>
          ) : recentes.length === 0 ? (
            <View style={styles.estado}>
              <Text style={styles.iconeVazio}>＋</Text>
              <Text style={styles.tituloVazio}>Ainda não há transações</Text>
              <Text style={styles.textoEstado}>Registe a primeira receita ou despesa para começar.</Text>
            </View>
          ) : (
            recentes.map((transacao) => <TransacaoItem key={transacao.id} transacao={transacao} />)
          )}
        </View>
        <Text style={styles.rodape}>Os dados são guardados localmente neste dispositivo.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CORES.fundo },
  conteudo: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: Platform.OS === 'web' ? 110 : 28, gap: 18 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 2, gap: 10 },
  textoCabecalho: { flex: 1 },
  marca: { color: CORES.texto, fontSize: 23, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: CORES.secundario, fontSize: 13, marginTop: 4, lineHeight: 19 },
  avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#EAF3FC', alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: CORES.primario, fontWeight: '800', fontSize: 13 },
  aviso: { color: '#8A4B08', backgroundColor: '#FFF4D6', borderRadius: 12, padding: 12, fontSize: 12, lineHeight: 18 },
  cartaoSaldo: { backgroundColor: CORES.primarioEscuro, borderRadius: 24, padding: 22, overflow: 'hidden' },
  rotuloSaldo: { color: '#DBEAF8', fontSize: 14, fontWeight: '600' },
  valorSaldo: { color: '#FFFFFF', fontSize: 34, fontWeight: '800', letterSpacing: -0.8, marginTop: 9 },
  carregador: { alignSelf: 'flex-start', marginVertical: 12 },
  notaSaldo: { color: '#D2E3F4', fontSize: 12, marginTop: 8 },
  botaoAdicionar: { marginTop: 20, alignSelf: 'flex-start', minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, backgroundColor: '#FFFFFF' },
  sinalMais: { color: CORES.primarioEscuro, fontSize: 20, lineHeight: 22, fontWeight: '700' },
  textoBotaoAdicionar: { color: CORES.primarioEscuro, fontSize: 13, fontWeight: '800' },
  premido: { opacity: 0.84 },
  resumos: { flexDirection: 'row', gap: 12 },
  cartaoResumo: { flex: 1, minWidth: 0, backgroundColor: CORES.cartao, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#EEF1F5' },
  rotuloResumo: { color: CORES.secundario, fontSize: 12, fontWeight: '600' },
  valorResumo: { fontSize: 16, fontWeight: '800', marginTop: 8 },
  cartaoMes: { backgroundColor: CORES.cartao, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#EEF1F5', gap: 18 },
  cabecalhoCartao: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tituloCartao: { color: CORES.texto, fontSize: 16, fontWeight: '800' },
  textoCartao: { color: CORES.secundario, fontSize: 12, marginTop: 4, textTransform: 'capitalize' },
  iconeMes: { color: CORES.primario, fontSize: 23, fontWeight: '700' },
  linhaTotaisMes: { flexDirection: 'row', gap: 10 },
  totalMes: { flex: 1, minWidth: 0, gap: 5 },
  rotuloMes: { color: CORES.secundario, fontSize: 11, fontWeight: '600' },
  valorMes: { fontSize: 13, fontWeight: '800' },
  secaoRecordes: { gap: 11 },
  resumosRecordes: { flexDirection: 'row', gap: 12 },
  cartaoRecorde: { flex: 1, minWidth: 0, minHeight: 140, backgroundColor: CORES.cartao, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EEF1F5', gap: 6 },
  marcadorRecorde: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  rotuloRecorde: { color: CORES.secundario, fontSize: 11, fontWeight: '700' },
  valorRecorde: { fontSize: 16, fontWeight: '800' },
  mesRecorde: { color: CORES.texto, fontSize: 11, textTransform: 'capitalize' },
  semRecorde: { color: CORES.secundario, fontSize: 11, lineHeight: 16, marginTop: 5 },
  cabecalhoSecao: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 2 },
  tituloSecao: { color: CORES.texto, fontSize: 18, fontWeight: '800' },
  textoSecao: { color: CORES.secundario, fontSize: 12, marginTop: 4 },
  verTudo: { color: CORES.primario, fontSize: 12, fontWeight: '700' },
  cartaoLista: { backgroundColor: CORES.cartao, borderRadius: 20, paddingHorizontal: 16, borderWidth: 1, borderColor: '#EEF1F5' },
  estado: { minHeight: 175, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18 },
  iconeVazio: { width: 42, height: 42, borderRadius: 15, overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', backgroundColor: '#EAF3FC', color: CORES.primario, fontSize: 27, fontWeight: '500' },
  tituloVazio: { color: CORES.texto, fontSize: 15, fontWeight: '700', marginTop: 2 },
  textoEstado: { color: CORES.secundario, fontSize: 12, textAlign: 'center', lineHeight: 18 },
  rodape: { color: CORES.secundario, fontSize: 11, textAlign: 'center', marginTop: 2 },
});
