# SKILL: VALIDAÇÃO ESTRITA DE DADOS E TECLADOS NATIVOS (MOBILE UX)

Esta skill define as regras obrigatórias para todos os formulários e inputs do sistema "No Aprendi". O objetivo é garantir a integridade dos dados (evitando erros no backend) e melhorar a experiência do utilizador (UX) em telemóveis, garantindo que o teclado correto aparece para cada tipo de dado.

## 1. REGRAS DE VALIDAÇÃO COM ZOD (OBRIGATÓRIO)
Toda a validação de dados deve ser feita usando a biblioteca **Zod** antes de os dados serem enviados para o backend.
- **Nomes e Apelidos:** O nome completo do aluno ou encarregado deve ter no mínimo 3 caracteres (ex: "Ana", "Mário"). No entanto, o apelido pode ter apenas 2 caracteres (ex: "Cá", "Dó", "Sá" - muito comum na Guiné-Bissau). O campo não pode aceitar números ou caracteres especiais (apenas letras, espaços e hífenes).
- **Idades/Inteiros:** Campos como "Número de alunos" ou "Idade" devem aceitar apenas números inteiros positivos. O Zod deve rejeitar decimais e letras.
- **E-mail:** Deve ser validado com o método nativo do Zod (`z.string().email()`) que garante a presença do `@` e do `.` depois do `@`.
- **Passwords:** Devem ter no mínimo 6 caracteres (para não ser demasiado difícil para os pais), mas exigir pelo menos 1 letra e 1 número.

## 2. TECLADOS NATIVOS E MOBILE-FIRST (INPUT TYPES)
Nunca use `<input type="text">` para tudo. O teclado do telemóvel deve adaptar-se ao campo:
- **Texto (Nomes):** `<input type="text" autoCapitalize="words" autoCorrect="off" />`
- **Números (Inteiros/Telefone):** `<input type="tel" inputMode="numeric" pattern="[0-9]*" />` (Mostra o teclado numérico no telemóvel).
- **E-mail:** `<input type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" />` (Mostra o teclado com o @ visível).
- **Password:** `<input type="password" />` (Esconde os caracteres).
- **Datas:** `<input type="date" />` (Abre o seletor de datas nativo do telemóvel).

## 3. TRATAMENTO DE ERROS NA UI (FEEDBACK VISUAL)
- O erro só deve aparecer **depois** de o utilizador tentar submeter o formulário ou depois de sair do campo (onBlur).
- A mensagem de erro deve ser simples, em português claro e colocada imediatamente abaixo do campo. Ex: *"O nome precisa de pelo menos 3 letras."*
- O input deve ficar com uma borda vermelha (ex: `border-red-500`) quando tiver erro, e com uma borda azul (`border-primary`) quando estiver focado e correto.
- Nunca use `alert()` do navegador. Use componentes de texto ou toasts.

## 4. EXEMPLO DE IMPLEMENTAÇÃO (Siga este padrão)
Para qualquer formulário, use o React Hook Form + Zod.

```typescript
// Exemplo de Schema Zod para um Aluno
import { z } from 'zod';

export const alunoSchema = z.object({
  nomeCompleto: z.string().min(3, "O nome precisa de pelo menos 3 letras.").regex(/^[a-zA-ZÀ-ÿ\s-]+$/, "O nome só pode ter letras."),
  apelido: z.string().min(2, "O apelido precisa de pelo menos 2 letras.").regex(/^[a-zA-ZÀ-ÿ\s-]+$/, "O apelido só pode ter letras."),
  idade: z.coerce.number().int("A idade deve ser um número inteiro.").positive("A idade deve ser positiva."),
  emailEncarregado: z.string().email("Insira um e-mail válido (ex: nome@dominio.com)."),
});