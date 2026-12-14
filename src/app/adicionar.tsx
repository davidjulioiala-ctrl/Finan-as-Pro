import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatePickerField } from '@/components/DatePickerField';
import { useFinancas, type TipoTransacao } from '@/contexts/FinancasContext';

const CORES = {
  fundo: '#F5F7FA',
  cartao: '#FFFFFF',
  texto: '#172033',
  secundario: '#738094',
  primario: '#2678C8',
  primarioClaro: '#EAF3FC',
  linha: '#E4E9F0',
  erro: '#B42318',
  receita: '#16845B',
  despesa: '#C44D55',
};

const CATEGORIAS: Record<TipoTransacao, string[]> = {
  receita: ['Salário', 'Vendas', 'Serviços', 'Oferta', 'Outros'],
  despesa: ['Alimentação', 'Transporte', 'Habitação', 'Saúde', 'Educação', 'Lazer', 'Compras', 'Outros'],
};

function dataLocalHoje(): string {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function dataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

export default function AdicionarScreen() {
  const { adicionarTransacao } = useFinancas();
  const [tipo, setTipo] = useState<TipoTransacao>('despesa');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS.despesa[0]);
  const [data, setData] = useState(dataLocalHoje);
  const [erro, setErro] = useState('');
  const [aGuardar, setAGuardar] = useState(false);

  function mudarTipo(novoTipo: TipoTransacao) {
    setTipo(novoTipo);
    setCategoria(CATEGORIAS[novoTipo][0]);
    setErro('');
  }

  async function guardar() {
    const descricaoLimpa = descricao.trim();
    const valorNumerico = Number(valor);

    if (!descricaoLimpa || descricaoLimpa.length > 70) {
      setErro('Escreva uma descrição com até 70 caracteres.');
      return;
    }
    if (!/^\d+$/.test(valor.trim()) || !Number.isSafeInteger(valorNumerico) || valorNumerico <= 0) {
      setErro('Indique um valor inteiro positivo em FCFA.');
      return;
    }
    if (!categoria) {
      setErro('Escolha uma categoria.');
      return;
    }
    if (!dataValida(data)) {
      setErro('Escolha uma data válida no formato DD/MM/AAAA.');
      return;
    }

    setErro('');
    setAGuardar(true);
    try {
      await adicionarTransacao({
        descricao: descricaoLimpa,
        valor: valorNumerico,
        tipo,
        categoria,
        data,
      });
      router.replace('/');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível guardar a transação.');
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <Text style={styles.titulo}>Nova transação</Text>
          <Text style={styles.subtitulo}>Registe uma entrada ou saída de dinheiro.</Text>
        </View>

        <View style={styles.cartao}>
          <Text style={styles.rotulo}>Tipo de transação</Text>
          <View style={styles.seletorTipo}>
            {(['despesa', 'receita'] as const).map((opcao) => {
              const selecionada = tipo === opcao;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                  key={opcao}
                  onPress={() => mudarTipo(opcao)}
                  style={[
                    styles.botaoTipo,
                    selecionada && {
                      backgroundColor: opcao === 'receita' ? '#E8F6EF' : '#FCEDEE',
                      borderColor: opcao === 'receita' ? CORES.receita : CORES.despesa,
                    },
                  ]}>
                  <Text style={[styles.textoTipo, selecionada && { color: opcao === 'receita' ? CORES.receita : CORES.despesa }]}>
                    {opcao === 'receita' ? 'Receita' : 'Despesa'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.rotulo}>Descrição</Text>
          <TextInput
            accessibilityLabel="Descrição da transação"
            autoCapitalize="sentences"
            maxLength={70}
            onChangeText={setDescricao}
            placeholder="Ex.: Compras no mercado"
            placeholderTextColor={CORES.secundario}
            returnKeyType="next"
            style={styles.input}
            value={descricao}
          />

          <Text style={styles.rotulo}>Valor em FCFA</Text>
          <TextInput
            accessibilityLabel="Valor em FCFA"
            keyboardType="number-pad"
            onChangeText={(texto) => setValor(texto.replace(/[^0-9]/g, ''))}
            placeholder="Ex.: 15000"
            placeholderTextColor={CORES.secundario}
            returnKeyType="done"
            style={styles.input}
            value={valor}
          />
          <Text style={styles.ajuda}>Introduza um número inteiro, sem separadores decimais.</Text>

          <Text style={styles.rotulo}>Categoria</Text>
          <View style={styles.categorias}>
            {CATEGORIAS[tipo].map((item) => {
              const selecionada = categoria === item;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                  key={item}
                  onPress={() => setCategoria(item)}
                  style={[styles.chip, selecionada && styles.chipSelecionado]}>
                  <Text style={[styles.textoChip, selecionada && styles.textoChipSelecionado]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.rotulo}>Data (DD/MM/AAAA)</Text>
          <DatePickerField
            value={data}
            onChange={(novaData) => {
              setData(novaData);
              setErro('');
            }}
          />

          {!!erro && <Text accessibilityLiveRegion="polite" style={styles.erro}>{erro}</Text>}

          <Pressable
            accessibilityRole="button"
            disabled={aGuardar}
            onPress={() => void guardar()}
            style={({ pressed }) => [styles.botaoGuardar, pressed && !aGuardar && styles.botaoPremido, aGuardar && styles.botaoDesativado]}>
            {aGuardar ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.textoBotao}>Guardar transação</Text>}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CORES.fundo },
  conteudo: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20, paddingBottom: Platform.OS === 'web' ? 110 : 36, gap: 18 },
  cabecalho: { gap: 6, paddingTop: 10 },
  titulo: { color: CORES.texto, fontSize: 28, fontWeight: '800' },
  subtitulo: { color: CORES.secundario, fontSize: 14, lineHeight: 20 },
  cartao: { backgroundColor: CORES.cartao, borderRadius: 22, padding: 18, gap: 10, borderWidth: 1, borderColor: '#EEF1F5' },
  rotulo: { color: CORES.texto, fontSize: 14, fontWeight: '700', marginTop: 8 },
  seletorTipo: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  botaoTipo: { flex: 1, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: CORES.linha, alignItems: 'center', justifyContent: 'center' },
  textoTipo: { color: CORES.secundario, fontSize: 14, fontWeight: '700', textTransform: 'capitalize' },
  input: { minHeight: 50, borderWidth: 1, borderColor: CORES.linha, borderRadius: 14, paddingHorizontal: 14, color: CORES.texto, fontSize: 15, backgroundColor: '#FFFFFF' },
  ajuda: { color: CORES.secundario, fontSize: 12, marginTop: -5 },
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: CORES.linha, backgroundColor: '#FFFFFF' },
  chipSelecionado: { borderColor: CORES.primario, backgroundColor: CORES.primarioClaro },
  textoChip: { color: CORES.secundario, fontSize: 13, fontWeight: '600' },
  textoChipSelecionado: { color: CORES.primario },
  erro: { color: CORES.erro, fontSize: 13, lineHeight: 19 },
  botaoGuardar: { minHeight: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: CORES.primario, marginTop: 8 },
  botaoPremido: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  botaoDesativado: { opacity: 0.7 },
  textoBotao: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
