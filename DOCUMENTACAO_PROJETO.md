# Documentacao do Projeto

## Identificacao

**Nome do projeto:** Task Management

**Versao:** 1.0

**Autor:** Allan Mateus Arruda (`allanmateusk`)
**Finalidade:** Projeto academico desenvolvido para a disciplina Projeto de Software.

## Objetivo do Sistema

O Task Management e um sistema web para gerenciamento de usuarios e tarefas.
Ele permite cadastrar usuarios, criar tarefas vinculadas, acompanhar status e
vencimentos e enviar notificacoes assincronas por email quando uma nova tarefa
e criada.

## Descricao Geral

O projeto possui:

- frontend web desenvolvido com React;
- API REST desenvolvida com NestJS;
- persistencia relacional em PostgreSQL por meio do TypeORM;
- documentacao interativa da API com Swagger;
- fila SQS FIFO executada localmente pelo LocalStack;
- worker assincrono para notificacoes;
- integracao de email com EmailJS;
- execucao integrada por Docker Compose.

O backend implementado atualmente utiliza Controllers, Facades, Services,
Repositories TypeORM, DTOs e Mappers. A revisao arquitetural tambem apresenta
uma evolucao proposta baseada em Clean Architecture, portas e adaptadores,
Transactional Outbox, DLQ e consumo idempotente.

## Estrutura Atual do Projeto

```text
task-management-api/
|-- diagramas/
|   |-- imagens/             # Diagramas finais renderizados
|   `-- plantuml/            # Fontes PlantUML dos diagramas finais
|-- documentacao/
|   |-- imagens/             # Imagens utilizadas no documento academico
|   |-- Documentacao_de_Projeto_Task_Management_v1.0.docx
|   |-- REVISAO_ARQUITETURAL.md
|   `-- generate_documentacao.py
|-- frontend/
|   |-- src/                 # Aplicacao React
|   |-- DESIGN_SYSTEM.md
|   |-- Dockerfile
|   `-- package.json
|-- src/
|   |-- config/              # Swagger
|   |-- db/                  # TypeORM, entities e migrations
|   |-- email/               # Integracao EmailJS
|   |-- queue/               # Integracao SQS
|   |-- task/                # Modulo de tarefas
|   |-- users/               # Modulo de usuarios
|   |-- worker/              # Worker de notificacao
|   |-- app.module.ts
|   `-- main.ts
|-- test/                    # Testes e2e
|-- docker-compose.yml
|-- Dockerfile
|-- README.md
|-- DOCUMENTACAO_PROJETO.md
`-- package.json
```

Pastas de dependencias e builds, como `node_modules`, `dist` e
`frontend/dist`, nao fazem parte da entrega. Elas sao recriadas pelos comandos
de instalacao e build.

## Tecnologias Utilizadas

| Tecnologia | Funcao |
|---|---|
| TypeScript | Linguagem principal |
| NestJS | Framework da API REST e worker |
| React e Vite | Frontend web |
| Redux Toolkit / RTK Query | Estado e consumo da API |
| Material UI e Tailwind CSS | Interface visual |
| TypeORM | Mapeamento objeto-relacional |
| PostgreSQL 16 | Banco de dados relacional |
| AWS SQS / LocalStack | Mensageria FIFO local |
| EmailJS | Envio de notificacoes por email |
| Swagger / OpenAPI | Documentacao e teste dos endpoints |
| Docker Compose | Orquestracao dos servicos |
| Jest | Testes unitarios e e2e |
| PlantUML | Modelagem UML e arquitetural |

## Descricao dos Modulos

### Users

Responsavel pelo cadastro, consulta, atualizacao e remocao de usuarios. Aplica
validacoes de DTO, transforma senhas em hash e evita exposicao do hash nas
respostas da API.

### Tasks

Responsavel pelo cadastro, consulta, atualizacao e remocao de tarefas. Valida o
usuario associado, ordena tarefas por vencimento e publica o evento
`task.created`.

### Queue

Encapsula a comunicacao com a fila SQS FIFO. Publica, recebe e remove mensagens
da fila utilizada pelo fluxo assincrono.

### Email e Worker

O worker consome eventos `task.created`, consulta os dados associados e utiliza
o EmailJS para enviar a notificacao. Quando as credenciais nao estao
configuradas, o envio e ignorado com aviso no log.

### Database

Configura o TypeORM, as entidades `UserEntity` e `TaskEntity` e as migrations
que versionam o esquema PostgreSQL.

### Frontend

Fornece dashboard, gerenciamento de usuarios e gerenciamento de tarefas. O
frontend utiliza RTK Query para consumir a API e invalidar caches apos
alteracoes.

## Arquitetura e Documentacao Academica

O comportamento atualmente implementado esta descrito no
[README.md](README.md) e no documento
[`documentacao/Documentacao_de_Projeto_Task_Management_v1.0.docx`](documentacao/Documentacao_de_Projeto_Task_Management_v1.0.docx).

A auditoria critica e a proposta de evolucao arquitetural estao em
[`documentacao/REVISAO_ARQUITETURAL.md`](documentacao/REVISAO_ARQUITETURAL.md).

Os diagramas finais representam a arquitetura proposta apos a auditoria. A
proposta preserva o sistema como monolito modular, mas introduz Clean
Architecture, portas e adaptadores, Transactional Outbox, consumidor
idempotente, DLQ e melhor separacao entre aplicacao, dominio e infraestrutura.

## Diagramas Atualizados

Os fontes finais estao em `diagramas/plantuml/`. As imagens renderizadas estao
em `diagramas/imagens/`.

| Diagrama | Fonte | Funcao |
|---|---|---|
| Arquitetura proposta | `architecture.puml` | Apresenta os principais subsistemas, fluxos sincronicos e assincronos e limites arquiteturais. |
| Componentes e interfaces | `components.puml` | Mostra componentes, interfaces fornecidas e interfaces requeridas conforme UML. |
| Pacotes | `packages.puml` | Mostra a estrutura modular proposta e a regra de dependencia da Clean Architecture. |
| Classes de dominio | `class-diagram.puml` | Representa agregados, value objects, eventos e portas principais. |
| Casos de uso | `use-case.puml` | Apresenta os objetivos de negocio dos atores externos. |
| Implantacao | `deployment.puml` | Mostra API, frontend, relay, worker, PostgreSQL, filas e observabilidade. |
| Modelo de dados | `data-model.puml` | Apresenta o esquema relacional proposto, incluindo outbox e idempotencia. |
| Estados da tarefa | `task-state.puml` | Apresenta a politica proposta de transicoes de estado da tarefa. |
| Sequencia - criar usuario | `sequence-create-user.puml` | Detalha criacao de usuario, hashing e tratamento de duplicidade. |
| Sequencia - criar tarefa | `sequence-create-task.puml` | Detalha criacao de tarefa, outbox, publicacao e notificacao idempotente. |
| Sequencia - alterar estado | `sequence-update-task.puml` | Detalha validacao de transicoes e concorrencia otimista. |
| Comunicacao - criar tarefa | `communication-create-task.puml` | Mostra a colaboracao entre adaptador, caso de uso, portas e persistencia. |

O arquivo `diagramas/plantuml/style.puml` centraliza o padrao visual utilizado
pelos diagramas finais.

## Como Executar

### Requisitos

- Node.js e npm;
- Docker Desktop, para execucao integrada;
- arquivo `.env` local baseado em `.env.example`, quando necessario.

### Execucao com Docker Compose

```bash
npm install
npm run docker:up
```

Servicos principais:

| Servico | Endereco |
|---|---|
| Frontend | `http://localhost:5173` |
| API | `http://localhost:3000` |
| Swagger | `http://localhost:3000/docs` |
| PostgreSQL | `localhost:5432` |
| LocalStack / SQS | `http://localhost:4566` |

Para encerrar:

```bash
npm run docker:down
```

### Execucao Local

```bash
npm install
npm run frontend:install
Copy-Item .env.example .env
npm run migration:run
npm run start:dev
```

Em outro terminal:

```bash
npm run frontend:dev
```

## Testes, Builds e Simulacoes

```bash
npm run build
npm run frontend:build
npm run test
npm run test:e2e
npm run lint
```

O Swagger, disponivel em `http://localhost:3000/docs`, pode ser utilizado para
simular chamadas da API:

1. criar um usuario em `POST /users`;
2. copiar o `id` retornado;
3. criar uma tarefa em `POST /tasks` utilizando o `userId`;
4. consultar tarefas por usuario em `GET /users/:userId/tasks`.

## Observacoes Importantes para Avaliacao

- Os diagramas finais foram revisados e renderizados a partir dos fontes
  PlantUML.
- A implementacao atual e a arquitetura proposta estao claramente
  diferenciadas na documentacao.
- O projeto nao envia `.env`, builds ou dependencias instaladas.
- O arquivo `.env.example` documenta as variaveis esperadas sem expor
  credenciais locais.
- A publicacao atual de eventos e best-effort. O Transactional Outbox mostrado
  nos diagramas e uma melhoria arquitetural proposta, ainda nao implementada.
- A implementacao atual usa SHA-256 para fins didaticos. A revisao recomenda
  Argon2 ou bcrypt para uma versao de producao.
- A cobertura automatizada atual e basica e deve ser ampliada em uma evolucao
  futura.

## Autores

- Allan Mateus Arruda
- GitHub: `allanmateusk`
- Email: `allanmateusk@gmail.com`
