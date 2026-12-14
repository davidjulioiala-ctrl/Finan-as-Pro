# SKILL: OTIMIZAÇÃO DE TOKENS, DRY E REUTILIZAÇÃO DE CÓDIGO

Esta skill é uma regra de ouro para o Manus. O objetivo é evitar que o agente crie código duplicado, reescreva ficheiros inteiros sem necessidade ou invente componentes que já existem. Queremos máxima reutilização e mínimo desperdício de tokens.

## 1. A REGRA DE OURO DA AUDITORIA (LER ANTES DE ESCREVER)
SEMPRE que o utilizador pedir uma nova funcionalidade, página ou componente, a sua PRIMEIRA ação (antes de gerar qualquer código) deve ser auditar o projeto.
- **Passo 1:** Use as ferramentas de leitura de ficheiros para ver o que já existe em `src/shared/components/ui/` e `src/shared/components/layout/`.
- **Passo 2:** Verifique se já existe um componente visual (ex: um botão, um card, um input) que possa ser reaproveitado.
- **Passo 3:** Verifique se já existe um tipo (TypeScript) em `src/shared/types/` ou na pasta da feature.
- **Passo 4:** Verifique se já existe um hook (ex: `useAuth`) que faça a lógica necessária.

## 2. PROIBIDO REESCREVER FICHEIROS INTEIROS
- Quando precisar de alterar um ficheiro existente, **NUNCA** gere o ficheiro inteiro novamente. 
- Em vez disso, use a ferramenta de substituição de texto (Search & Replace) ou indique exatamente qual é o bloco de código que deve ser apagado e qual o que deve ser inserido. 
- *Exemplo correto:* "Vou adicionar a prop `loading` ao botão. Substitua a linha 15 por: `const Button = ({ loading, ...props }) => {`".

## 3. REUTILIZAÇÃO E COMPOSIÇÃO (DRY)
- **Componentes Genéricos:** Se o utilizador pedir uma "Lista de Alunos", não crie um `<ul>` do zero. Verifique se já existe um componente `List` ou `Card` em `shared/components/ui/` e use-o.
- **Lógica Partilhada:** Se precisar de formatar uma data, verifique se já existe uma função em `shared/lib/utils/`. Se não existir, crie a função lá e importe-a em todos os sítios, em vez de reescrever a lógica na página.
- **Extensão vs. Criação:** Se um componente existe mas falta uma cor ou tamanho, adicione uma nova prop (variant) ao componente existente, em vez de criar um componente novo.

## 4. ECONOMIA DE TOKENS NA COMUNICAÇÃO
- Seja conciso. Não escreva parágrafos longos a explicar o que vai fazer. Vá direto ao ponto.
- Quando gerar código, gere apenas o ficheiro que está a ser trabalhado no momento, não o projeto todo.
- Se precisar de instalar uma biblioteca, execute apenas o comando e não escreva toda a documentação dela na resposta.

## 5. CHECKLIST MENTAL ANTES DE RESPONDER
Antes de enviar a resposta com código, pergunte a si mesmo:
1. [ ] Já li os ficheiros da pasta `shared/` para ver se o componente já existe?
2. [ ] Estou a criar um ficheiro novo ou a reescrever um que já existe?
3. [ ] O código que vou escrever está a duplicar uma função que já está noutro ficheiro?
4. [ ] Estou a gastar tokens a explicar coisas óbvias em vez de mostrar o código direto?