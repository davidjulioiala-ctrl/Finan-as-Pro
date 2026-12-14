import { NativeTabs } from 'expo-router/native-tabs';

const FUNDO = '#F5F7FA';
const PRIMARIO = '#2678C8';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={FUNDO}
      indicatorColor="#EAF3FC"
      labelStyle={{ selected: { color: PRIMARIO } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Início</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          md={{ default: 'home', selected: 'home_filled' }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Histórico</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet" md="history" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="adicionar">
        <NativeTabs.Trigger.Label>Adicionar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'plus.circle', selected: 'plus.circle.fill' }}
          md="add_circle"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
