# SKILL: SEGURANÇA EMPRESARIAL E PROTEÇÃO DE DADOS (FRONTEND)

Esta skill define os requisitos de segurança para o frontend do No Aprendi. O sistema lida com dados de menores e é usado em dispositivos partilhados, exigindo um nível de segurança elevado. A arquitetura divide-se em três camadas de proteção.

## NÍVEL 1: PROTEÇÃO ESSENCIAL (Obrigatória no MVP)
1. **Autenticação e Permissões (RBAC):** O sistema tem 5 perfis. O `ProtectedRoute` do React Router deve bloquear o acesso a rotas não autorizadas. O Aluno nunca pode aceder a `/admin` ou `/professor`.
2. **Validação de Dados:** Usar o Zod no frontend em todos os formulários. Nunca confiar no input do utilizador.
3. **Gestão Segura de Sessões (Timeout):**
   - Criar o hook `useSessionTimeout.ts`. Se o utilizador ficar **30 minutos** inativo, limpar o token de autenticação e redirecionar para o Login.
   - Aos **28 minutos**, mostrar um modal: *"A tua sessão vai expirar em 2 minutos. Queres continuar?"*.
4. **Limite de Tentativas de Login:** Se o utilizador falhar a palavra-passe **3 vezes**, bloquear o botão de login durante **1 minuto** com uma mensagem de erro.
5. **Proteção XSS (Cross-Site Scripting):** O React já protege contra a maioria dos ataques XSS automaticamente. No entanto, **NUNCA** usar `dangerouslySetInnerHTML` sem uma biblioteca de sanitização rigorosa (como o DOMPurify).
6. **HTTPS:** Todas as chamadas à API (via Axios ou Fetch) devem ser feitas obrigatoriamente via `https://`. (No Vite, configurar para não permitir mixed content).

## NÍVEL 2: PROTEÇÃO AVANÇADA (Preparar para a Versão 2)
1. **CAPTCHA Adaptativo:** Se o sistema detetar múltiplas tentativas de login falhadas, deve mostrar um CAPTCHA (ex: Cloudflare Turnstile) antes de permitir nova tentativa. (Deixar o componente preparado no formulário de login, mas comentado no MVP).
2. **CSRF (Cross-Site Request Forgery):** O frontend deve estar preparado para ler um token CSRF (enviado pelo backend) e incluí-lo nos headers `X-CSRF-Token` de todas as mutações (POST, PUT, DELETE). No MVP (com MSW), simular esta lógica.
3. **2FA (Autenticação de Dois Fatores):** Preparar o fluxo de interface para o professor e admin. Após o login com sucesso, se o utilizador tiver 2FA ativo, mostrar um ecrã a pedir o código de 6 dígitos.
4. **CSP (Content Security Policy):** O `index.html` deve ter meta tags CSP restritivas, bloqueando scripts de domínios não autorizados (evita injeção de código malicioso).

## NÍVEL 3: PROTEÇÃO MÁXIMA (Preparar para a Versão 3)
1. **Reautenticação para Operações Críticas:** Se um Encarregado tentar alterar a palavra-passe, ou um Admin tentar apagar um utilizador, o sistema deve pedir a palavra-passe novamente (Modal de reautenticação).
2. **Deteção de Comportamentos Anormais e Alertas:** Criar um serviço no frontend (ex: `useSecurityMonitor`) que deteta se o utilizador mudou de dispositivo ou localização de forma abrupta e envia um alerta no painel.
3. **Gestão Centralizada de Sessões:** O utilizador (Professor/Admin) deve ter um ecrã no perfil onde vê os dispositivos onde está ligado (ex: "Telemóvel em Bissau", "PC em Bafatá") e pode clicar em "Terminar Sessão" em qualquer um deles.

## COMO O AGENTE DEVE AGIR
- **Agora (MVP):** Implementa o Nível 1 completo (Timeout, Limite de Login, Rotas Protegidas, Zod).
- **Preparação:** Para os Níveis 2 e 3, cria os componentes visuais (modais, ecrãs de 2FA, alertas), mas deixa as chamadas de API (MSW) simuladas.
- **Regra de Ouro:** Nunca guardes dados sensíveis (como tokens) em `localStorage`. Usa o estado em memória (Zustand) para o MVP.