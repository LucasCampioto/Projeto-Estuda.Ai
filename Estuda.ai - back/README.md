# System Audio Transcriber v2.1

API FastAPI para transcrição de áudio do sistema em tempo real, com suporte a análise de conteúdo usando LLMs.

## 📋 Descrição

Este projeto é uma API REST que captura áudio do sistema (loopback) ou do microfone, transcreve usando Whisper (API OpenAI ou modelo local com faster-whisper), e permite análise do conteúdo transcrito usando modelos de linguagem (LLM) como OpenAI GPT.

## 🔧 Pré-requisitos

- **Python 3.11+** (recomendado 3.11)
- **pip** (gerenciador de pacotes Python)
- **Chave de API OpenAI** (para uso com Whisper API e LLMs)
- **Sistema operacional**: Windows, Linux ou macOS

### Notas sobre dependências do sistema:

- **soundcard**: Requer drivers de áudio apropriados
  - Windows: Geralmente funciona out-of-the-box
  - Linux: Pode precisar de `portaudio19-dev` ou similar
  - macOS: Pode precisar de configurações adicionais

## 📦 Instalação

### 1. Clone o repositório (se aplicável)

```bash
cd system-audio-transcriber-v2.1
```

### 2. Crie um ambiente virtual (recomendado)

**Windows:**
```powershell
python -m venv venv
venv\Scripts\activate
```

**Linux/macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Instale as dependências

```bash
pip install -r requirements.txt
```

**Nota**: O projeto já inclui um ambiente virtual (`venv`) com as dependências instaladas. Se preferir usar o existente, apenas ative-o.

## ⚙️ Configuração

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Backend de transcrição: "whisper_api" ou "faster_whisper"
ASR_BACKEND=whisper_api

# Modelo para Whisper API (se usar whisper_api)
ASR_MODEL=whisper-1

# Modelo local para faster-whisper (se usar faster_whisper): tiny, base, small, medium, large
ASR_LOCAL_MODEL=small

# Idioma padrão para transcrição (código ISO 639-1: pt, en, es, etc.)
DEFAULT_LANGUAGE=pt

# Provedor de LLM: "openai"
LLM_PROVIDER=openai

# Chave de API OpenAI (obrigatório para whisper_api e LLM)
OPENAI_API_KEY=sua_chave_api_aqui

# Fonte de áudio: "loopback" (captura do sistema) ou "microphone" (microfone)
AUDIO_INPUT=loopback

# Configurações de áudio
SAMPLE_RATE=48000
CHANNELS=2
CHUNK_SECONDS=10

# Diretório para armazenar dados (sessões, assistentes, etc.)
DATA_DIR=./data

# Configurações do servidor
HOST=127.0.0.1
PORT=8000

# Origens permitidas para CORS (separadas por vírgula)
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Variáveis de Ambiente Explicadas

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `ASR_BACKEND` | Backend de transcrição: `whisper_api` ou `faster_whisper` | `whisper_api` |
| `ASR_MODEL` | Modelo Whisper da OpenAI (se usar API) | `whisper-1` |
| `ASR_LOCAL_MODEL` | Modelo local faster-whisper | `small` |
| `DEFAULT_LANGUAGE` | Idioma padrão (pt, en, es, etc.) | `pt` |
| `LLM_PROVIDER` | Provedor de LLM | `openai` |
| `OPENAI_API_KEY` | **Obrigatório** - Chave da API OpenAI | - |
| `AUDIO_INPUT` | `loopback` (sistema) ou `microphone` | `loopback` |
| `SAMPLE_RATE` | Taxa de amostragem do áudio | `48000` |
| `CHANNELS` | Número de canais (1=mono, 2=stereo) | `2` |
| `CHUNK_SECONDS` | Duração de cada chunk de áudio em segundos | `10` |
| `DATA_DIR` | Diretório de dados | `./data` |
| `HOST` | Host do servidor | `127.0.0.1` |
| `PORT` | Porta do servidor | `8000` |
| `CORS_ORIGINS` | Origens permitidas (CORS) | `http://localhost:3000,...` |

## 🚀 Como Executar

### 1. Ative o ambiente virtual (se ainda não estiver ativo)

**Windows:**
```powershell
venv\Scripts\activate
```

**Linux/macOS:**
```bash
source venv/bin/activate
```

### 2. Execute o servidor

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Ou, se preferir usar as configurações do `.env`:

```bash
python -m uvicorn app.main:app --reload
```

### 3. Acesse a documentação interativa

Após iniciar o servidor, acesse:

- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc
- **API Root**: http://127.0.0.1:8000/

## 📁 Estrutura do Projeto

```
system-audio-transcriber-v2.1/
├── app/
│   ├── api/
│   │   ├── assistants.py      # Rotas de assistentes
│   │   └── routes.py          # Rotas principais (sessões, grupos, aulas)
│   ├── core/
│   │   ├── config.py          # Configurações e variáveis de ambiente
│   │   └── logging.py         # Configuração de logs
│   ├── models/
│   │   ├── assistant_schemas.py
│   │   ├── assistant_store.py
│   │   ├── schemas.py         # Schemas Pydantic
│   │   └── session_state.py   # Gerenciamento de estado
│   ├── services/
│   │   ├── assistant_index.py
│   │   ├── audio_capture.py   # Captura de áudio
│   │   ├── llm.py             # Cliente LLM
│   │   ├── oai_chat.py
│   │   ├── pipeline.py        # Pipeline de processamento
│   │   └── transcription.py   # Serviço de transcrição
│   └── main.py                # Aplicação FastAPI principal
├── data/                      # Dados persistidos (sessões, assistentes)
├── requirements.txt           # Dependências Python
├── .env                       # Variáveis de ambiente (criar)
└── README.md                  # Este arquivo
```

## 🔌 Principais Endpoints da API

### Sessões
- `POST /sessions` - Criar nova sessão
- `GET /sessions` - Listar todas as sessões
- `PATCH /sessions/{session_id}` - Atualizar sessão
- `DELETE /sessions/{session_id}` - Deletar sessão
- `GET /sessions/{session_id}/tree` - Obter árvore da sessão

### Grupos
- `POST /sessions/{session_id}/groups` - Criar grupo
- `GET /sessions/{session_id}/groups` - Listar grupos
- `PATCH /sessions/{session_id}/groups/{group_id}` - Atualizar grupo
- `DELETE /sessions/{session_id}/groups/{group_id}` - Deletar grupo

### Aulas (Lessons)
- `POST /sessions/{session_id}/groups/{group_id}/lessons` - Criar aula
- `GET /sessions/{session_id}/groups/{group_id}/lessons` - Listar aulas
- `PATCH /sessions/{session_id}/groups/{group_id}/lessons/{lesson_id}` - Atualizar aula
- `DELETE /sessions/{session_id}/groups/{group_id}/lessons/{lesson_id}` - Deletar aula
- `POST /lessons/{lesson_id}/start` - Iniciar captura/transcrição
- `POST /lessons/{lesson_id}/stop` - Parar captura/transcrição
- `GET /lessons/{lesson_id}/transcript` - Obter transcrição
- `POST /lessons/{lesson_id}/analyze` - Analisar conteúdo
- `GET /lessons/{lesson_id}/analysis` - Obter análise

### Assistentes
- Endpoints relacionados a assistentes (ver `/docs` para detalhes)

## 🎯 Fluxo de Uso

1. **Criar uma Sessão**: `POST /sessions` com nome e prompt opcional
2. **Criar um Grupo**: `POST /sessions/{session_id}/groups`
3. **Criar uma Aula**: `POST /sessions/{session_id}/groups/{group_id}/lessons`
4. **Iniciar Captura**: `POST /lessons/{lesson_id}/start` - Inicia captura de áudio e transcrição
5. **Parar Captura**: `POST /lessons/{lesson_id}/stop` - Para captura e gera análise automática
6. **Obter Transcrição**: `GET /lessons/{lesson_id}/transcript`
7. **Analisar Conteúdo**: `POST /lessons/{lesson_id}/analyze` com prompt personalizado

## 🐛 Solução de Problemas

### Erro: "soundcard não disponível"
- **Windows**: Instale drivers de áudio atualizados
- **Linux**: Instale `portaudio19-dev`: `sudo apt-get install portaudio19-dev`
- **macOS**: Instale via Homebrew: `brew install portaudio`

### Erro: "OPENAI_API_KEY não encontrada"
- Certifique-se de criar o arquivo `.env` na raiz do projeto
- Verifique se a chave está correta e válida

### Erro ao iniciar a captura de áudio
- Verifique se o dispositivo de áudio está disponível
- Para `loopback`, certifique-se de que há áudio tocando no sistema
- Tente mudar `AUDIO_INPUT` para `microphone` se `loopback` não funcionar

### Porta 8000 já em uso
- Altere a porta no arquivo `.env`: `PORT=8001`
- Ou use outra porta: `uvicorn app.main:app --port 8001`

## 📝 Dependências Principais

- **fastapi**: Framework web moderno e rápido
- **uvicorn**: Servidor ASGI
- **faster-whisper**: Transcrição de áudio local (alternativa à API)
- **openai**: Cliente para API OpenAI
- **soundcard**: Captura de áudio do sistema
- **llama-index**: Framework para RAG e LLMs
- **pydantic**: Validação de dados

## 📄 Licença

Este projeto é privado/proprietário.

## 👤 Autor

Sistema de Transcrição de Áudio v2.1

---

**Nota**: Este projeto requer uma chave de API OpenAI válida para funcionar. Certifique-se de ter uma conta OpenAI e uma chave de API configurada.

