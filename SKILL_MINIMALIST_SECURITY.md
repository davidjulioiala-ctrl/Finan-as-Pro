# SKILL: MINIMALISMO, SEGURANÇA E FOCO NO MVP (NO APRENDI)

Esta skill sobrepõe-se a qualquer desejo de "escrever muito código". O seu objetivo é garantir que o Manus escreve apenas o estritamente necessário, mantendo a segurança e a consistência.

## 1. A REGRA DO "CÓDIGO MÍNIMO VIÁVEL" (MVP)
- **Não crie pastas ou ficheiros vazios/vazios:** Se um componente ainda não é usado, não o crie.
- **Não crie componentes genéricos demais:** Se o projeto precisa apenas de um botão primário e um secundário, não crie um `Button` com 15 variações (outline, ghost, link, etc.) que nunca serão usadas.
- **Evite bibliotecas pesadas:** Se precisar de formatar uma data, use o JavaScript nativo (`Intl.DateTimeFormat`) em vez de instalar o `moment.js` ou `date-fns`. Menos dependências = menos vulnerabilidades.

## 2. SEGURANÇA NO FRONTEND (OBRIGATÓRIO)
O frontend lida com dados de crianças e menores. A segurança não é negociável:
- **Sanitização de Dados:** Nunca use `dangerouslySetInnerHTML` (React). Se precisar de renderizar HTML (ex: texto rico), use bibliotecas de sanitização rigorosas (como `dompurify`).
- **Gestão de Tokens (JWT):** NÃO guarde tokens de autenticação no `localStorage` (vulnerável a XSS). Como estamos a fazer uma PWA, use cookies `HttpOnly` (quando o backend estiver pronto) ou guarde o token apenas no estado da aplicação (Zustand) em memória para o MVP.
- **Validação de Inputs:** Todos os formulários DEVEM ter validação no frontend com `Zod`. Nunca confie no que o utilizador digita.
- **Dependências:** Antes de instalar um novo pacote (via `npm install`), pergunte ao utilizador se é realmente necessário. Prefira soluções nativas do React ou do Browser.

## 3. CONSISTÊNCIA E TIPAGEM ESTRITA
- **TypeScript Estrito:** Nunca use `any`. Se não souber o tipo, use `unknown` e faça o "type guard". O TypeScript previne que dados errados cheguem à interface da criança.
- **Nomenclatura:** 
  - Componentes e Páginas: `PascalCase` (ex: `AulaPlayer.tsx`).
  - Hooks: `camelCase` começando com `use` (ex: `useAulas.ts`).
  - Utilitários: `camelCase` (ex: `formatarData.ts`).
- **Tratamento de Erros:** Todo o pedido à API (TanStack Query) deve ter um estado de `isError` tratado na UI (ex: mostrar um componente `ErrorState`). Nunca deixe o ecrã em branco se a internet falhar.

## 4. COMO ESCREVER O CÓDIGO (PASSO A PASSO)
Quando o utilizador pedir uma nova funcionalidade (ex: "Cria a página de login"), siga este fluxo:
1. **Pense primeiro:** Explique brevemente o plano (quais ficheiros vai criar e porquê) antes de escrever o código.
2. **Escreva apenas 1 ou 2 ficheiros por vez.** 
3. **Mostre o código completo.** Sem `...` ou `// resto do código aqui`.
4. **Verifique os imports:** Garanta que tudo o que é importado realmente existe.

## 5. O QUE NÃO FAZER (ANTI-PADRÕES)
- ❌ Não crie ficheiros de testes (`*.test.tsx`) a menos que o utilizador peça expressamente.
- ❌ Não crie documentação extensa em markdown para cada componente.
- ❌ Não crie abstrações (ex: Context API para tudo) se o Zustand já resolve o problema.
- ❌ Não use bibliotecas de UI prontas (como Material-UI ou Ant Design). Use apenas Tailwind + Radix (que já estão configurados).
- ❌ Não configure o backend agora. Foque-se no frontend com dados falsos (MSW).

## 6. META DE PERFORMANCE E ACESSIBILIDADE
- Mantenha o tamanho do bundle pequeno. (Importe ícones individuais do Lucide, ex: `import { Home } from 'lucide-react'`).
- Use HTML semântico. Um botão que parece um botão deve ser uma tag `<button>`, não um `<div onClick={...}>`.