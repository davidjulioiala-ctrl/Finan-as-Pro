import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatarData } from '@/utils/formatadores';

interface DatePickerFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const CORES = {
  fundo: '#FFFFFF',
  texto: '#172033',
  secundario: '#738094',
  primario: '#2678C8',
  primarioClaro: '#EAF3FC',
  linha: '#E4E9F0',
};

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const DIAS_DA_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function dataISOParaDate(valor: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date();
  const [ano, mes, dia] = valor.split('-').map(Number);
  return new Date(ano, mes - 1, dia, 12, 0, 0, 0);
}

function dateParaISO(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function DatePickerField({ value, onChange, placeholder = 'Escolher data' }: DatePickerFieldProps) {
  const [aberto, setAberto] = useState(false);
  const [mesVisivel, setMesVisivel] = useState(() => {
    const dataSelecionada = dataISOParaDate(value);
    return new Date(dataSelecionada.getFullYear(), dataSelecionada.getMonth(), 1, 12);
  });

  const ano = mesVisivel.getFullYear();
  const mes = mesVisivel.getMonth();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const deslocamento = (new Date(ano, mes, 1).getDay() + 6) % 7;
  const dias = Array.from({ length: 42 }, (_, indice) => {
    const dia = indice - deslocamento + 1;
    return dia < 1 || dia > diasNoMes ? null : dia;
  });
  const dataSelecionadaISO = value;

  function abrirCalendario() {
    const dataSelecionada = dataISOParaDate(value);
    setMesVisivel(new Date(dataSelecionada.getFullYear(), dataSelecionada.getMonth(), 1, 12));
    setAberto(true);
  }

  function selecionarDia(dia: number) {
    onChange(dateParaISO(new Date(ano, mes, dia, 12)));
    setAberto(false);
  }

  function selecionarHoje() {
    const hoje = new Date();
    onChange(dateParaISO(hoje));
    setAberto(false);
  }

  function mudarMes(diferenca: number) {
    setMesVisivel((atual) => new Date(atual.getFullYear(), atual.getMonth() + diferenca, 1, 12));
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Data ${formatarData(value) || placeholder}, abrir calendário`}
        accessibilityHint="Escolha o dia, o mês e o ano."
        onPress={abrirCalendario}
        style={({ pressed }) => [styles.campo, pressed && styles.campoPremido]}>
        <Text style={styles.textoData}>{formatarData(value) || placeholder}</Text>
        <Text accessibilityElementsHidden style={styles.iconeCalendario}>▦</Text>
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={() => setAberto(false)}
        transparent
        visible={aberto}>
        <View style={styles.fundoModal}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar calendário"
            onPress={() => setAberto(false)}
            style={styles.fundoTocavel}
          />
          <View style={styles.cartaoModal}>
            <View style={styles.cabecalhoModal}>
              <Text style={styles.tituloModal}>Escolher data</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar calendário"
                hitSlop={10}
                onPress={() => setAberto(false)}
                style={styles.botaoFechar}>
                <Text style={styles.textoFechar}>×</Text>
              </Pressable>
            </View>

            <View style={styles.cabecalhoMes}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mês anterior"
                hitSlop={8}
                onPress={() => mudarMes(-1)}
                style={styles.botaoNavegacao}>
                <Text style={styles.setaNavegacao}>‹</Text>
              </Pressable>
              <Text accessibilityLiveRegion="polite" style={styles.tituloMes}>
                {MESES[mes][0].toUpperCase() + MESES[mes].slice(1)} {ano}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mês seguinte"
                hitSlop={8}
                onPress={() => mudarMes(1)}
                style={styles.botaoNavegacao}>
                <Text style={styles.setaNavegacao}>›</Text>
              </Pressable>
            </View>

            <View style={styles.linhaDiasSemana}>
              {DIAS_DA_SEMANA.map((dia) => (
                <View key={dia} style={styles.cabecalhoDia}>
                  <Text style={styles.textoDiaSemana}>{dia}</Text>
                </View>
              ))}
            </View>

            {Array.from({ length: 6 }, (_, semana) => (
              <View key={`semana-${semana}`} style={styles.linhaSemana}>
                {dias.slice(semana * 7, semana * 7 + 7).map((dia, indice) => {
                  if (dia === null) {
                    return <View key={`vazio-${semana}-${indice}`} style={styles.celulaDia} />;
                  }

                  const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                  const selecionado = iso === dataSelecionadaISO;

                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${dia} de ${MESES[mes]} de ${ano}`}
                      accessibilityState={{ selected: selecionado }}
                      key={iso}
                      onPress={() => selecionarDia(dia)}
                      style={[styles.celulaDia, selecionado && styles.diaSelecionado]}>
                      <Text style={[styles.textoDia, selecionado && styles.textoDiaSelecionado]}>{dia}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}

            <View style={styles.rodapeModal}>
              <Pressable accessibilityRole="button" onPress={() => setAberto(false)} style={styles.botaoSecundario}>
                <Text style={styles.textoBotaoSecundario}>Cancelar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={selecionarHoje} style={styles.botaoHoje}>
                <Text style={styles.textoBotaoHoje}>Hoje</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  campo: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: CORES.linha,
    borderRadius: 14,
    backgroundColor: CORES.fundo,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  campoPremido: { opacity: 0.8 },
  textoData: { color: CORES.texto, fontSize: 15 },
  iconeCalendario: { color: CORES.primario, fontSize: 20, fontWeight: '700' },
  fundoModal: {
    flex: 1,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14, 24, 40, 0.45)',
  },
  fundoTocavel: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  cartaoModal: {
    width: '100%',
    maxWidth: 380,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 12,
    borderRadius: 24,
    backgroundColor: CORES.fundo,
    borderWidth: 1,
    borderColor: '#EEF1F5',
  },
  cabecalhoModal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  tituloModal: { color: CORES.texto, fontSize: 18, fontWeight: '800' },
  botaoFechar: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  textoFechar: { color: CORES.secundario, fontSize: 27, lineHeight: 30 },
  cabecalhoMes: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  botaoNavegacao: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: CORES.primarioClaro,
  },
  setaNavegacao: { color: CORES.primario, fontSize: 28, lineHeight: 32, fontWeight: '600' },
  tituloMes: { color: CORES.texto, fontSize: 15, fontWeight: '700', textTransform: 'capitalize' },
  linhaDiasSemana: { flexDirection: 'row', marginBottom: 2 },
  cabecalhoDia: { flex: 1, height: 30, alignItems: 'center', justifyContent: 'center' },
  textoDiaSemana: { color: CORES.secundario, fontSize: 11, fontWeight: '700' },
  linhaSemana: { flexDirection: 'row' },
  celulaDia: {
    flex: 1,
    height: 40,
    margin: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
  },
  diaSelecionado: { backgroundColor: CORES.primario },
  textoDia: { color: CORES.texto, fontSize: 14, fontWeight: '600' },
  textoDiaSelecionado: { color: '#FFFFFF', fontWeight: '800' },
  rodapeModal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: CORES.linha,
  },
  botaoSecundario: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 12 },
  textoBotaoSecundario: { color: CORES.secundario, fontSize: 13, fontWeight: '700' },
  botaoHoje: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 12, backgroundColor: CORES.primario },
  textoBotaoHoje: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
