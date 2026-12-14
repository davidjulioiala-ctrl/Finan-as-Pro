# SKILL: UI/UX PROFISSIONAL, ANIMAÇÕES E DESIGN PREMIUM (NO APRENDI)

Esta skill serve para elevar a qualidade visual do projeto "No Aprendi". O objetivo é criar uma interface que não pareça um "site genérico de template", mas sim um produto digital moderno, imersivo, com micro-interações fluidas e digno de financiamento internacional.

## 1. REFERÊNCIAS VISUAIS (O QUE QUEREMOS)
O design deve inspirar-se em plataformas modernas de EdTech (como Duolingo, Khan Academy, ou aplicações de design premiadas no Dribbble/Behance). 
- **Estilo:** Clean, Editorial (muito espaço branco), com tipografia forte e contrastes de cores institucionais.
- **Fotografia/Ilustração:** Uso de imagens reais de crianças guineenses (quando disponível) ou ilustrações vetoriais modernas (flat design). Sempre com máscaras de imagem suaves (border-radius alto).

## 2. STACK DE ANIMAÇÕES (OBRIGATÓRIO)
Não use animações "pesadas" ou que deixem o site lento. Para um design premium, use:
- **Framer Motion (`framer-motion`):** A biblioteca padrão para animações em React. Use para transições de página, entrada de elementos (fade-in, slide-up) e micro-interações de botões.
- **Tailwind CSS (Utilities):** Use as classes nativas do Tailwind para transições simples (`transition-all`, `duration-300`, `ease-in-out`).
- **Radix UI:** Para componentes com estados complexos (Modais, Tabs), use as animações nativas do Radix.

## 3. REGRAS DE ANIMAÇÃO (MICRO-INTERAÇÕES)
- **Regra do "Sutil mas Notável":** As animações devem guiar o olhar, não distrair. Nada de elementos a rodar 360 graus sem motivo.
- **Hover States (Telemóvel/Desktop):** Todo o botão ou cartão clicável deve ter uma reação ao rato (`hover:scale-[1.02]`, `hover:shadow-lg`, `transition-transform`).
- **Feedback de Clique:** Ao clicar num botão, ele deve encolher ligeiramente (`active:scale-95`) para dar feedback físico (haptic-like).
- **Entrada de Ecrãs:** Quando o utilizador muda de página, o conteúdo principal deve surgir de baixo para cima e com opacidade (Fade Up). Exemplo: `<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>`
- **Esqueletos de Carregamento (Skeleton Loaders):** Nunca mostre um ecrã em branco enquanto os dados carregam. Use "pulsos" cinzentos (Skeleton) animados.

## 4. TIPOGRAFIA E ESPAÇAMENTO (ESTILO PREMIUM)
- **Fontes:** Use a fonte `Inter` para o corpo do texto e uma fonte mais impactante para títulos grandes (ex: `Outfit` ou `Poppins`). Configure no `tailwind.config.js`.
- **Escala Tipográfica:** Títulos principais (H1) muito grandes em Desktop (`text-5xl` ou `text-6xl`), com `tracking-tight` (letras mais juntas) e `font-bold`. O subtítulo deve ser mais suave (`text-gray-500`).
- **Espaço Negativo:** Nunca amontoe elementos. Use `padding` e `margin` generosos (ex: secções com `py-20` ou `py-24` no desktop).

## 5. ESTRUTURA DE DESIGN (LAYOUTS ESPECÍFICOS)
- **Dashboard do Aluno:** Deve parecer um jogo amigável, mas sério. Cartões (Cards) com cantos muito arredondados (`rounded-3xl`), cores vivas para as disciplinas e uma barra de progresso circular (usando animação no stroke).
- **Tela de Login:** Design dividido (Split-screen). Lado esquerdo: Ilustração apelativa ou fotografia de uma criança a estudar. Lado direito: Formulário limpo, com inputs que têm bordas suaves e animação de foco (borda azul e um leve "glow").
- **Player de Vídeo (Aulas):** O vídeo deve ter um destaque escuro ao redor (foco). Abaixo, a lista de exercícios com check-boxes animados (ao clicar, o checkbox faz uma animação de "desenhar" o visto).

## 6. O QUE EVITAR (DESIGN GENÉRICO)
- ❌ Cores berrantes ou combinações de mau gosto (ex: vermelho vivo com verde). Mantenha-se fiel à paleta: Azul `#1F4E79`, Teal `#2E9B8F` e Laranja `#ED7D31`.
- ❌ Cantos retos (0px radius) em toda a interface. Use `rounded-xl` ou `rounded-2xl` para um aspeto moderno.
- ❌ Bordas duras e sombras escuras (black drop shadows). Use sombras muito suaves e difusas (ex: `shadow-sm` ou `shadow-[0_4px_20px_rgba(0,0,0,0.05)]`).
- ❌ Textos longos sem espaçamento (line-height baixo). Use `leading-relaxed` no Tailwind.

## 7. COMO VOCÊ DEVE AGIR
Quando o utilizador pedir um novo componente ou página:
1. **Antes de codificar:** Descreva as animações que vai usar e o aspeto visual (ex: "Vou criar um botão azul que cresce 2% no hover e tem um ícone que desliza para a direita").
2. **Adicione o Framer Motion** (assuma que está instalado. Se não estiver, indique ao utilizador para rodar `npm install framer-motion`).
3. **Código com Tailwind:** Aplique as classes de espaçamento, `rounded-2xl`, `shadow-sm` e `transition` em todos os elementos interativos.