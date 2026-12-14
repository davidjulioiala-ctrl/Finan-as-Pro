import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useFinancas } from '@/contexts/FinancasContext';

const CORES = {
  fundo: '#F5F7FA',
  cartao: '#FFFFFF',
  texto: '#172033',
  secundario: '#738094',
  primario: '#2678C8',
  primarioEscuro: '#185A9D',
  linha: '#E4E9F0',
  erro: '#B42318',
};

export function FirstAccessGate({ children }: { children: ReactNode }) {
  const { nome, guardarNome, carregando, erroArmazenamento } = useFinancas();
  const [nomeIntroduzido, setNomeIntroduzido] = useState('');
  const [erroLocal, setErroLocal] = useState('');
  const [aGuardar, setAGuardar] = useState(false);

  async function continuar() {
    const nomeLimpo = nomeIntroduzido.trim().replace(/\s+/g, ' ');
    if (nomeLimpo.length < 2) {
      setErroLocal('Escreva o seu nome (pelo menos duas letras).');
      return;
    }

    setErroLocal('');
    setAGuardar(true);
    try {
      await guardarNome(nomeLimpo);
    } catch (falha) {
      setErroLocal(falha instanceof Error ? falha.message : 'Não foi possível guardar o nome. Tente novamente.');
    } finally {
      setAGuardar(false);
    }
  }

  if (carregando) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.estadoCarregamento}>
          <ActivityIndicator color={CORES.primario} />
          <Text style={styles.textoSecundario}>A preparar os seus dados…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (nome) return <>{children}</>;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <View style={styles.cartao}>
          <View style={styles.marca}><Text style={styles.marcaTexto}>FinançasPro</Text></View>
          <Text style={styles.etiqueta}>PRIMEIRA UTILIZAÇÃO</Text>
          <Text style={styles.titulo}>Como devemos chamar-lhe?</Text>
          <Text style={styles.descricao}>
            O seu nome será guardado neste dispositivo e usado para personalizar o resumo das suas finanças.
          </Text>

          {!!erroArmazenamento && <Text accessibilityLiveRegion="polite" style={styles.aviso}>{erroArmazenamento}</Text>}

          <Text style={styles.rotulo}>O seu nome</Text>
          <TextInput
            accessibilityLabel="O seu nome"
            autoCapitalize="words"
            autoComplete="name"
            maxLength={50}
            onChangeText={(texto) => {
              setNomeIntroduzido(texto);
              setErroLocal('');
            }}
            onSubmitEditing={() => void continuar()}
            placeholder="Ex.: Ana Silva"
            placeholderTextColor={CORES.secundario}
            returnKeyType="done"
            style={styles.input}
            value={nomeIntroduzido}
          />

          {!!erroLocal && <Text accessibilityLiveRegion="polite" style={styles.erro}>{erroLocal}</Text>}

          <Pressable
            accessibilityRole="button"
            disabled={aGuardar}
            onPress={() => void continuar()}
            style={({ pressed }) => [styles.botao, pressed && !aGuardar && styles.botaoPremido, aGuardar && styles.botaoDesativado]}>
            {aGuardar ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.textoBotao}>Continuar</Text>}
          </Pressable>
          <Text style={styles.nota}>O nome fica guardado localmente; não é enviado para a Internet.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CORES.fundo },
  conteudo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center', justifyContent: 'center', padding: 20 },
  cartao: { padding: 22, borderRadius: 24, backgroundColor: CORES.cartao, borderWidth: 1, borderColor: '#EEF1F5' },
  marca: { alignSelf: 'flex-start', marginBottom: 28, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: '#EAF3FC' },
  marcaTexto: { color: CORES.primarioEscuro, fontSize: 13, fontWeight: '800' },
  etiqueta: { color: CORES.primario, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  titulo: { color: CORES.texto, fontSize: 26, lineHeight: 32, fontWeight: '800', marginTop: 8 },
  descricao: { color: CORES.secundario, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 20 },
  aviso: { color: '#8A4B08', backgroundColor: '#FFF4D6', borderRadius: 12, padding: 12, fontSize: 12, lineHeight: 18, marginBottom: 10 },
  rotulo: { color: CORES.texto, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  input: { minHeight: 52, paddingHorizontal: 14, borderWidth: 1, borderColor: CORES.linha, borderRadius: 14, backgroundColor: '#FFFFFF', color: CORES.texto, fontSize: 15 },
  erro: { color: CORES.erro, fontSize: 12, lineHeight: 18, marginTop: 8 },
  botao: { minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 16, borderRadius: 15, backgroundColor: CORES.primario },
  botaoPremido: { opacity: 0.86 },
  botaoDesativado: { opacity: 0.7 },
  textoBotao: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  nota: { color: CORES.secundario, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 },
  estadoCarregamento: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  textoSecundario: { color: CORES.secundario, fontSize: 13 },
});
