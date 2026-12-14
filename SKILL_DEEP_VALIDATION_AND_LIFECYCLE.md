# SKILL: VALIDAÇÃO EM PROFUNDIDADE (FRONT/BACK/DB) E CICLO DE VIDA DO ALUNO

Esta skill define regras de arquitetura para garantir que os dados são validados em todas as camadas e que as regras de negócio de unicidade e progressão de ano são cumpridas.

## 1. A REGRA DA VALIDAÇÃO EM TRÊS CAMADAS (DEFENSE IN DEPTH)
Nenhuma regra de negócio pode viver apenas no frontend. A validação tem de ser replicada:

1. **Frontend (React + Zod):** Valida para dar *feedback rápido* ao utilizador (UX). Impede o envio de formulários com erros óbvios (ex: falta de @ no e-mail).
2. **Backend (Spring Boot + Bean Validation):** Valida para garantir a *integridade lógica*. O backend não confia no frontend. Usa anotações como `@NotBlank`, `@Size(min=3)`, `@Email`, `@Pattern` nas entidades/DTOs Java.
3. **Base de Dados (PostgreSQL):** Valida para garantir a *integridade estrutural*. Usa restrições como `NOT NULL`, `UNIQUE`, `CHECK` (ex: `CHECK (idade > 0)`). É a última linha de defesa.

*Nota para o Manus:* No frontend, crie os Schemas Zod de forma a espelhar exatamente as restrições que o backend vai impor. Se o backend exige `min(3)`, o Zod do frontend também exige.

## 2. REGRAS DE UNICIDADE (EVITAR DUPLICADOS)
O sistema não pode permitir registos duplicados. A verificação tem de acontecer no Backend (base de dados), mas o Frontend deve antecipar o erro.

- **Encarregado:** O `email` e o `número de telefone` são únicos. Se um encarregado tentar registar-se duas vezes com o mesmo e-mail, o backend deve rejeitar com HTTP 409 (Conflict).
- **Aluno:** O aluno não tem e-mail. A sua unicidade é garantida por:
  - Um `código_aluno` único gerado pelo sistema (ex: `AL-2026-0001`).
  - Ou pela combinação de `nome_completo` + `data_nascimento` + `id_encarregado` (para evitar que o mesmo pai crie o mesmo filho duas vezes).
- **Professor:** O `email` e o `número de identificação profissional` (se existir) são únicos.

**Como implementar no Frontend:**
Antes de submeter o formulário de registo, se o campo e-mail for preenchido, o frontend pode fazer uma chamada rápida à API (ex: `GET /api/auth/check-email?email=...`) para avisar imediatamente: *"Este e-mail já está registado. Faça login."*

## 3. CICLO DE VIDA DO ALUNO E RENOVAÇÃO DE ANO
O aluno não deve ser "apagado" ou "recriado" no fim do ano. Ele progride.

- **Estado do Aluno:** A entidade Aluno deve ter um campo `status` (`ativo`, `inativo`, `formado`) e um campo `classe_atual` (3 ou 4).
- **Regra de Renovação:** No final do ano letivo, o encarregado acede ao painel e clica em **"Renovar Matrícula"**.
- **O que acontece na renovação:**
  1. O aluno mantém o mesmo ID e o mesmo histórico de progresso.
  2. O campo `classe_atual` passa de 3 para 4 (ou de 4 para "Concluído").
  3. O histórico do ano anterior fica arquivado, mas visível para o encarregado.
  4. **Não há novo registo** (não se cria uma nova conta).

**Como implementar no Frontend:**
- O painel do Encarregado deve ter um botão claro: *"Renovar Matrícula para 4.ª Classe"* (que só aparece se o aluno estiver na 3.ª e tiver concluído os requisitos, ou se for época de renovação).
- Ao clicar, deve abrir um modal de confirmação (Radix UI Dialog), explicando que o aluno vai progredir de nível, mantendo o histórico.

## 4. COMO O AGENTE DEVE AGIR
Ao criar os formulários e as regras:
1. No Schema Zod (Frontend), inclua validações de formato.
2. Na API (Mock MSW), simule as respostas de erro `409 Conflict` se o e-mail já existir.
3. Na UI, mostre o erro de duplicado de forma amigável (ex: *"Este e-mail já está em uso. Tente fazer login ou recuperar a palavra-passe."*).
4. No ecrã do Encarregado, desenhe o fluxo de renovação (botão + modal de confirmação + atualização do estado do aluno).