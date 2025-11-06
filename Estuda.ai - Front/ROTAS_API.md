# 📚 Documentação de Rotas da API

Este documento descreve todas as rotas da API disponíveis no projeto e onde cada uma é utilizada no código frontend.

**Base URL:** Configurada via variável de ambiente `NEXT_PUBLIC_API_BASE_URL` ou padrão `http://127.0.0.1:8000`

---

## 📋 Índice

1. [Sessões](#sessões)
2. [Grupos](#grupos)
3. [Lições/Aulas](#liçõesaulas)
4. [Assistentes](#assistentes)

---

## 🗂️ Sessões

### `GET /sessions` - Listar Sessões

**Função:** `listSessions()`

**Descrição:** Retorna uma lista de todas as sessões disponíveis.

**Onde é usada:**
- `components/SessionGrid.js` (linha 7)
  - Usa SWR para buscar e exibir todas as sessões na página inicial
  - Atualiza automaticamente quando os dados mudam
  
- `components/assistants/AssistantForm.js` (linha 27)
  - Carrega a lista de sessões no dropdown quando o formulário é montado
  - Permite selecionar uma sessão para criar um assistente com escopo de sessão

**Payload de resposta esperado:**
```javascript
{
  items: [
    {
      session_id: "string",
      name: "string",
      groups: number
    }
  ]
}
```

---

### `POST /sessions` - Criar Sessão

**Função:** `createSession(payload)`

**Descrição:** Cria uma nova sessão no sistema.

**Onde é usada:**
- `components/HeroCreateSession.js` (linha 8)
  - Chamada quando o formulário de criação de sessão é submetido
  - Após criação bem-sucedida, redireciona para a página da sessão criada

**Payload de envio:**
```javascript
{
  name: "string",        // Nome da sessão (obrigatório)
  prompt: "string",      // Prompt base para análises
  language: "string"     // Idioma (ex: "pt", "en")
}
```

**Resposta esperada:**
```javascript
{
  session_id: "string"
}
```

---

### `GET /sessions/{sessionId}/tree` - Obter Árvore da Sessão

**Função:** `getSessionTree(sessionId)`

**Descrição:** Retorna a estrutura completa da sessão incluindo grupos e lições (árvore hierárquica).

**Onde é usada:**
- `app/sessions/[sessionId]/page.js` (linha 13)
  - Usa SWR para buscar e exibir a estrutura completa da sessão
  - Mostra grupos e lições aninhadas
  - Atualiza automaticamente quando os dados mudam

**Resposta esperada:**
```javascript
{
  session_id: "string",
  name: "string",
  prompt: "string",
  groups: [
    {
      group_id: "string",
      name: "string",
      lessons: [
        {
          lesson_id: "string",
          name: "string",
          running: boolean
        }
      ]
    }
  ]
}
```

---

### `PATCH /sessions/{sessionId}` - Atualizar Sessão

**Função:** `updateSession(sessionId, payload)`

**Descrição:** Atualiza informações de uma sessão existente.

**Onde é usada:**
- `app/sessions/[sessionId]/page.js` (linhas 16, 20)
  - **Linha 16:** Renomeia a sessão através do componente `InlineEdit`
  - **Linha 20:** Atualiza o prompt da sessão através do componente `InlineEdit`
  - Após atualização, recarrega os dados usando `mutate()` do SWR

**Payload de envio:**
```javascript
{
  name?: "string",      // Novo nome (opcional)
  prompt?: "string"     // Novo prompt (opcional)
}
```

---

### `DELETE /sessions/{sessionId}` - Excluir Sessão

**Função:** `deleteSession(sessionId)`

**Descrição:** Remove uma sessão e todo o seu conteúdo (grupos e lições).

**Onde é usada:**
- `app/sessions/[sessionId]/page.js` (linha 24)
  - Chamada quando o usuário clica em "Excluir sessão"
  - Solicita confirmação antes de excluir
  - Após exclusão, redireciona para a página inicial (`/`)

**⚠️ Ação destrutiva:** Esta operação remove permanentemente a sessão e todo o seu conteúdo.

---

## 👥 Grupos

### `GET /sessions/{sessionId}/groups` - Listar Grupos

**Função:** `listGroups(sessionId)`

**Descrição:** Retorna todos os grupos de uma sessão específica.

**Onde é usada:**
- `components/assistants/AssistantForm.js` (linha 37)
  - Carrega grupos quando uma sessão é selecionada
  - Usado para popular o dropdown de grupos ao criar assistente com escopo de grupo
  - Atualiza automaticamente quando `sessionId` muda

**Resposta esperada:**
```javascript
{
  items: [
    {
      group_id: "string",
      name: "string"
    }
  ]
}
```

---

### `POST /sessions/{sessionId}/groups` - Criar Grupo

**Função:** `createGroup(sessionId, payload)`

**Descrição:** Cria um novo grupo dentro de uma sessão.

**Onde é usada:**
- `components/GroupCreateForm.js` (linha 7)
  - Chamada quando o formulário de criação de grupo é submetido
  - Após criação, recarrega a lista de grupos na página da sessão

**Payload de envio:**
```javascript
{
  name: "string"  // Nome do grupo (obrigatório)
}
```

---

### `PATCH /sessions/{sessionId}/groups/{groupId}` - Atualizar Grupo

**Função:** `updateGroup(sessionId, groupId, payload)`

**Descrição:** Atualiza informações de um grupo existente.

**Onde é usada:**
- `components/GroupCard.js` (linha 14)
  - Renomeia o grupo através do componente `InlineEdit`
  - Após atualização, recarrega os dados da sessão

**Payload de envio:**
```javascript
{
  name: "string"  // Novo nome do grupo
}
```

---

### `DELETE /sessions/{sessionId}/groups/{groupId}` - Excluir Grupo

**Função:** `deleteGroup(sessionId, groupId)`

**Descrição:** Remove um grupo e todas as lições dentro dele.

**Onde é usada:**
- `components/GroupCard.js` (linha 19)
  - Chamada quando o usuário clica em "Excluir"
  - Solicita confirmação antes de excluir (inclui aviso sobre exclusão de todas as aulas)
  - Após exclusão, recarrega os dados da sessão

**⚠️ Ação destrutiva:** Remove o grupo e todas as lições associadas.

---

## 📖 Lições/Aulas

### `GET /sessions/{sessionId}/groups/{groupId}/lessons` - Listar Lições

**Função:** `listLessons(sessionId, groupId)`

**Descrição:** Retorna todas as lições de um grupo específico.

**Onde é usada:**
- `components/assistants/AssistantForm.js` (linha 47)
  - Carrega lições quando um grupo é selecionado
  - Usado para popular o dropdown de lições ao criar assistente com escopo de lição
  - Atualiza automaticamente quando `sessionId` ou `groupId` mudam

**Resposta esperada:**
```javascript
{
  items: [
    {
      lesson_id: "string",
      name: "string",
      running: boolean
    }
  ]
}
```

---

### `POST /sessions/{sessionId}/groups/{groupId}/lessons` - Criar Lição

**Função:** `createLesson(sessionId, groupId, payload)`

**Descrição:** Cria uma nova lição/aula dentro de um grupo.

**Onde é usada:**
- `components/LessonCreateForm.js` (linha 7)
  - Chamada quando o formulário de criação de lição é submetido
  - Após criação, recarrega a lista de lições no grupo

**Payload de envio:**
```javascript
{
  name: "string"  // Nome da lição/aula (obrigatório)
}
```

---

### `PATCH /lessons/{lessonId}` - Atualizar Lição

**Função:** `updateLesson(lessonId, payload)`

**Descrição:** Atualiza informações de uma lição existente.

**Onde é usada:**
- `components/LessonRow.js` (linha 28)
  - Renomeia a lição através do componente `InlineEdit`
  - Após atualização, recarrega os dados do grupo

**Payload de envio:**
```javascript
{
  name: "string"  // Novo nome da lição
}
```

---

### `DELETE /lessons/{lessonId}` - Excluir Lição

**Função:** `deleteLesson(lessonId)`

**Descrição:** Remove uma lição permanentemente.

**Onde é usada:**
- `components/LessonRow.js` (linha 33)
  - Chamada quando o usuário clica no botão de excluir
  - Solicita confirmação antes de excluir
  - Após exclusão, recarrega os dados do grupo

**⚠️ Ação destrutiva:** Remove permanentemente a lição e seus dados associados.

---

### `POST /lessons/{lessonId}/start` - Iniciar Captura

**Função:** `startLesson(lessonId)`

**Descrição:** Inicia a captura/gravação de uma lição.

**Onde é usada:**
- `components/LessonRow.js` (linha 23)
  - Chamada quando o usuário clica no botão de play (▶️)
  - Ativa o estado de captura (`isCapturing = true`)
  - Desativa o estado de análise
  - Após iniciar, recarrega os dados do grupo

**Resposta:** Não retorna dados específicos, apenas indica sucesso.

---

### `POST /lessons/{lessonId}/stop` - Parar Captura

**Função:** `stopLesson(lessonId)`

**Descrição:** Para a captura/gravação de uma lição e inicia a análise.

**Onde é usada:**
- `components/LessonRow.js` (linha 24)
  - Chamada quando o usuário clica no botão de pausa (⏸️)
  - Para a captura (`isCapturing = false`)
  - Ativa o estado de análise temporariamente
  - Após parar, busca automaticamente a transcrição e análise
  - Desativa o estado de análise após carregar os dados

**Fluxo:**
1. Para a captura
2. Ativa estado "Gerando análise..."
3. Busca transcrição e análise em paralelo
4. Desativa estado de análise

---

### `GET /lessons/{lessonId}/transcript` - Obter Transcrição

**Função:** `getTranscript(lessonId)`

**Descrição:** Retorna a transcrição de uma lição (texto gerado da captura).

**Onde é usada:**
- `components/LessonRow.js` (linha 18)
  - Chamada quando o usuário expande uma lição para ver detalhes
  - Buscada em paralelo com a análise através de `Promise.all()`
  - Exibida na seção "Transcrição" quando a lição está expandida

**Resposta esperada:**
```javascript
{
  transcript: "string"  // Texto da transcrição
}
```

---

### `GET /lessons/{lessonId}/analysis` - Obter Análise

**Função:** `getAnalysis(lessonId)`

**Descrição:** Retorna a análise gerada de uma lição (em markdown).

**Onde é usada:**
- `components/LessonRow.js` (linha 18)
  - Chamada quando o usuário expande uma lição para ver detalhes
  - Buscada em paralelo com a transcrição através de `Promise.all()`
  - Exibida na seção "Análise" renderizada como markdown usando `ReactMarkdown`

**Resposta esperada:**
```javascript
{
  analysis_text: "string"  // Análise em formato markdown
}
```

---

## 🤖 Assistentes

Todas as rotas de assistentes estão agrupadas no objeto `AssistantsAPI` em `lib/api.js`.

---

### `GET /assistants` - Listar Assistentes

**Função:** `AssistantsAPI.list()`

**Descrição:** Retorna uma lista de todos os assistentes criados.

**Onde é usada:**
- `app/assistants/page.js` (linha 18)
  - Chamada na função `refresh()` quando a página carrega
  - Exibe todos os assistentes em cards na página principal de assistentes
  - Atualiza quando um assistente é criado, treinado ou deletado

**Resposta esperada:**
```javascript
{
  items: [
    {
      assistant_id: "string",
      name: "string",
      description: "string",
      scope_type: "session" | "group" | "lesson",
      status: "string",
      top_k: number,
      // ... outros campos
    }
  ]
}
```

---

### `GET /assistants/{id}` - Obter Assistente

**Função:** `AssistantsAPI.get(id)`

**Descrição:** Retorna os detalhes completos de um assistente específico.

**Onde é usada:**
- `components/chat/AssistantChatWidget.js` (linha 19)
  - Carrega informações do assistente ativo quando o widget é aberto
  - Usado para exibir o nome do assistente no cabeçalho do widget
  
- `app/assistants/[assistantId]/page.js` (linha 22)
  - Carrega os detalhes do assistente quando a página de detalhes é acessada
  - Exibe informações do assistente no cabeçalho da página

**Resposta esperada:**
```javascript
{
  assistant_id: "string",
  name: "string",
  description: "string",
  scope_type: "session" | "group" | "lesson",
  status: "string",
  system_prompt: "string",
  llm_model: "string",
  embed_model: "string",
  top_k: number,
  require_context: boolean,
  min_score: number,
  // ... outros campos
}
```

---

### `POST /assistants` - Criar Assistente

**Função:** `AssistantsAPI.create(payload)`

**Descrição:** Cria um novo assistente RAG com configurações específicas.

**Onde é usada:**
- `components/assistants/AssistantForm.js` (linha 68)
  - Chamada quando o formulário de criação de assistente é submetido
  - Após criação bem-sucedida, limpa o formulário e atualiza a lista de assistentes

**Payload de envio:**
```javascript
{
  name: "string",                    // Nome do assistente (obrigatório)
  description: "string",             // Descrição (opcional)
  scope_type: "session" | "group" | "lesson",  // Tipo de escopo
  session_id: "string",              // ID da sessão (se escopo = session/group/lesson)
  group_id: "string",               // ID do grupo (se escopo = group/lesson)
  lesson_id: "string",              // ID da lição (se escopo = lesson)
  system_prompt: "string",          // Instruções para o assistente
  llm_model: "string",              // Modelo LLM (padrão: "gpt-4o-mini")
  embed_model: "string",            // Modelo de embedding (padrão: "text-embedding-3-small")
  top_k: number,                    // Número de documentos a recuperar (padrão: 8)
  require_context: boolean,         // Se deve exigir contexto (padrão: true)
  min_score: number                 // Score mínimo para incluir contexto (padrão: 0.2)
}
```

**Resposta esperada:**
```javascript
{
  assistant_id: "string",
  // ... outros campos do assistente criado
}
```

---

### `PATCH /assistants/{id}` - Atualizar Assistente

**Função:** `AssistantsAPI.update(id, payload)`

**Descrição:** Atualiza as configurações de um assistente existente.

**Onde é usada:**
- `components/assistants/AssistantConfigModal.js` (linha 33)
  - Chamada quando o usuário salva as alterações no modal de configuração
  - Permite atualizar nome, descrição, system prompt, modelos, top_k, etc.
  - Após salvar, fecha o modal e atualiza a lista de assistentes

**Payload de envio:**
```javascript
{
  name?: "string",
  description?: "string",
  system_prompt?: "string",
  llm_model?: "string",
  embed_model?: "string",
  top_k?: number,
  use_reranker?: boolean,
  require_context?: boolean,
  min_score?: number,
  scope_type?: "session" | "group" | "lesson",
  session_id?: "string",
  group_id?: "string",
  lesson_id?: "string"
}
```

---

### `DELETE /assistants/{id}` - Excluir Assistente

**Função:** `AssistantsAPI.remove(id)`

**Descrição:** Remove um assistente permanentemente.

**Onde é usada:**
- `components/assistants/AssistantCard.js` (linha 21)
  - Chamada quando o usuário clica no botão de excluir (ícone de lixeira)
  - Solicita confirmação antes de excluir
  - Após exclusão, atualiza a lista de assistentes

**⚠️ Ação destrutiva:** Remove permanentemente o assistente e todas as conversas associadas.

---

### `POST /assistants/{id}/train` - Treinar Assistente

**Função:** `AssistantsAPI.train(id)`

**Descrição:** Inicia o processo de treinamento do assistente com o conteúdo baseado no escopo definido.

**Onde é usada:**
- `components/assistants/AssistantCard.js` (linha 13)
  - Chamada quando o usuário clica no botão de treinar (ícone de play)
  - Ativa estado de loading durante o treinamento
  - Após treinamento, atualiza a lista de assistentes para refletir o novo status

**Resposta:** Não retorna dados específicos, apenas indica sucesso.

**Nota:** O treinamento processa o conteúdo baseado no `scope_type`:
- **session:** Treina com todo o conteúdo da sessão
- **group:** Treina apenas com aulas do grupo
- **lesson:** Treina apenas com conteúdo da lição específica

---

### `POST /assistants/{assistantId}/conversations` - Criar Conversa

**Função:** `AssistantsAPI.createConversation(assistantId, { title, system_prompt_override })`

**Descrição:** Cria uma nova conversa com um assistente.

**Onde é usada:**
- `components/chat/AssistantChatWidget.js` (linha 34)
  - Cria automaticamente uma conversa quando o widget é aberto e não há conversa ativa
  - Salva o ID da conversa no estado global (Zustand) para uso posterior
  
- `app/assistants/[assistantId]/page.js` (linha 28)
  - Cria uma conversa quando a página de detalhes do assistente é carregada
  - Similar ao widget, cria automaticamente se não existir

**Payload de envio:**
```javascript
{
  title?: "string",                    // Título da conversa (opcional, padrão: "Chat")
  system_prompt_override?: "string"    // Override do system prompt (opcional)
}
```

**Resposta esperada:**
```javascript
{
  conversation_id: "string"
}
```

---

### `GET /assistants/{assistantId}/conversations` - Listar Conversas

**Função:** `AssistantsAPI.listConversations(assistantId)`

**Descrição:** Retorna todas as conversas de um assistente.

**Onde é usada:**
- **Não utilizada no código atual** - Esta rota está disponível mas não é chamada em nenhum componente.

**Possível uso futuro:** Listar histórico de conversas em uma interface de histórico.

---

### `GET /assistants/{assistantId}/conversations/{conversationId}` - Obter Conversa

**Função:** `AssistantsAPI.getConversation(assistantId, conversationId)`

**Descrição:** Retorna os detalhes de uma conversa específica, incluindo todas as mensagens.

**Onde é usada:**
- `components/chat/AssistantChatWidget.js` (linha 38)
  - Carrega as mensagens da conversa ativa quando o widget é aberto
  - Exibe o histórico de mensagens no widget de chat
  
- `app/assistants/[assistantId]/page.js` (linha 32)
  - Carrega as mensagens da conversa quando a página de detalhes é carregada
  - Similar ao widget, exibe o histórico completo

**Resposta esperada:**
```javascript
{
  conversation_id: "string",
  title: "string",
  messages: [
    {
      role: "user" | "assistant",
      content: "string",
      sources?: [...]  // Fontes usadas (apenas para mensagens do assistente)
    }
  ]
}
```

---

### `DELETE /assistants/{assistantId}/conversations/{conversationId}` - Excluir Conversa

**Função:** `AssistantsAPI.deleteConversation(assistantId, conversationId)`

**Descrição:** Remove uma conversa permanentemente.

**Onde é usada:**
- **Não utilizada no código atual** - Esta rota está disponível mas não é chamada em nenhum componente.

**Possível uso futuro:** Permitir que usuários excluam conversas antigas.

---

### `POST /assistants/{assistantId}/conversations/{conversationId}/chat` - Enviar Mensagem

**Função:** `AssistantsAPI.chat(assistantId, conversationId, payload)`

**Descrição:** Envia uma mensagem para o assistente e recebe a resposta.

**Onde é usada:**
- `components/chat/AssistantChatWidget.js` (linha 52)
  - Chamada quando o usuário envia uma mensagem pelo widget flutuante
  - Adiciona a mensagem do usuário e a resposta do assistente ao estado de mensagens
  - Inclui `temperature` e `top_k` no payload para controlar o comportamento do modelo
  
- `app/assistants/[assistantId]/page.js` (linha 48)
  - Chamada quando o usuário envia uma mensagem na página de detalhes do assistente
  - Funcionalidade idêntica ao widget

**Payload de envio:**
```javascript
{
  message: "string",      // Texto da mensagem do usuário
  temperature?: number,   // Temperatura do modelo (padrão: 0.2)
  top_k?: number         // Top-k do modelo (padrão: 8)
}
```

**Resposta esperada:**
```javascript
{
  message: {
    role: "assistant",
    content: "string",    // Resposta do assistente
    sources: [...]        // Fontes/documentos usados para gerar a resposta
  }
}
```

---

## 📝 Notas Importantes

### Gerenciamento de Estado

- **SWR:** Usado para cache e revalidação automática em:
  - `SessionGrid.js` (lista de sessões)
  - `app/sessions/[sessionId]/page.js` (árvore da sessão)

- **Zustand:** Usado para estado global de assistentes em `lib/state.js`:
  - Assistente ativo
  - Estado do widget de chat (aberto/fechado)
  - IDs de conversas por assistente
  - Configurações de chat (temperature, top_k)

### Tratamento de Erros

A maioria das funções usa `try/catch` com `console.error` e `alert` para feedback ao usuário. Considere implementar um sistema de notificações mais robusto no futuro.

### Cache e Revalidação

- SWR gerencia cache automaticamente para rotas que o utilizam
- Outras rotas podem precisar de invalidação manual após mutações (ex: `mutate()` após criar/atualizar)

### Variáveis de Ambiente

A URL base da API é configurada via:
```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

Se não definida, usa o padrão `http://127.0.0.1:8000`.

---

## 🔄 Fluxo Típico de Uso

### Criar e Usar um Assistente

1. **Criar Sessão** → `POST /sessions`
2. **Criar Grupo** → `POST /sessions/{id}/groups`
3. **Criar Lição** → `POST /sessions/{id}/groups/{id}/lessons`
4. **Iniciar Captura** → `POST /lessons/{id}/start`
5. **Parar Captura** → `POST /lessons/{id}/stop` (gera transcrição e análise)
6. **Obter Transcrição/Analise** → `GET /lessons/{id}/transcript` e `GET /lessons/{id}/analysis`
7. **Criar Assistente** → `POST /assistants` (com escopo apropriado)
8. **Treinar Assistente** → `POST /assistants/{id}/train`
9. **Criar Conversa** → `POST /assistants/{id}/conversations`
10. **Chat** → `POST /assistants/{id}/conversations/{id}/chat`

---

**Última atualização:** Versão do projeto 0.3.0

