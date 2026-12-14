# FinançasPro

Aplicação móvel de finanças pessoais desenvolvida com Expo e React Native. Permite registar receitas e despesas, acompanhar o saldo e consultar os movimentos por período e categoria.

Repositório: [davidjulioiala-ctrl/Finan-as-Pro](https://github.com/davidjulioiala-ctrl/Finan-as-Pro)

## Funcionalidades

- Registo de receitas e despesas com descrição, valor, categoria e data.
- Pedido do nome na primeira utilização e saudação personalizada.
- Armazenamento local dos movimentos para utilização sem ligação à Internet.
- Cálculo automático do total de receitas, do total de despesas e do saldo restante.
- Histórico organizado por mês, com totais de entradas, saídas e saldo mensal.
- Pesquisa por descrição, categoria ou tipo de movimento.
- Filtros por receitas ou despesas, categoria e intervalo de datas.
- Gráfico de despesas por categoria, actualizado de acordo com os filtros.
- Destaques para o mês com maior despesa e o mês com maior receita.
- Calendário para escolher datas, apresentadas no formato DD/MM/AAAA.

## Tecnologias

- Expo SDK 58
- React Native 0.88
- TypeScript
- Expo Router
- AsyncStorage
- React Native SVG

## Requisitos

- Node.js e npm instalados.
- Expo Go num dispositivo móvel, caso pretenda testar a aplicação no telemóvel.

## Instalação

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/davidjulioiala-ctrl/Finan-as-Pro.git
cd Finan-as-Pro
npm install