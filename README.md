# Task Management API

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-0.3-FE0803)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?logo=swagger&logoColor=black)

Repositorio de uma API REST para gerenciamento de usuarios e tarefas.

Projeto construido com NestJS, TypeORM, PostgreSQL, Docker, Swagger e uma organizacao em camadas inspirada em principios SOLID e no padrao Facade.

## Sumario

- [Visao geral](#visao-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Diagramas](#diagramas)
- [Modelo de dados](#modelo-de-dados)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como executar com Docker](#como-executar-com-docker)
- [Como executar localmente](#como-executar-localmente)
- [Frontend](#frontend)
- [Swagger](#swagger)
- [Rotas da API](#rotas-da-api)
- [Exemplos de uso](#exemplos-de-uso)
- [Banco de dados e migrations](#banco-de-dados-e-migrations)
- [Qualidade e testes](#qualidade-e-testes)
- [Troubleshooting](#troubleshooting)
- [Links uteis](#links-uteis)

## Visao geral

A API permite cadastrar usuarios e criar tarefas vinculadas a cada usuario. Cada tarefa possui titulo, descricao, status, data de vencimento e uma referencia ao usuario dono da tarefa.

Principais objetivos do projeto:

- Expor uma API REST com NestJS.
- Persistir dados em PostgreSQL usando TypeORM.
- Documentar e testar os endpoints pelo Swagger.
- Rodar aplicacao e banco com Docker Compose.
- Organizar o codigo em camadas com Controller, Facade, Service e Repository.
- Separar entities de DTOs de resposta usando mappers.
- Aplicar separacao de responsabilidades e inversao de dependencia em pontos especificos.

## Funcionalidades

- Criar, listar, buscar, atualizar e remover usuarios.
- Criar, listar, buscar, atualizar e remover tarefas.
- Vincular uma tarefa a um usuario por `userId`.
- Listar tarefas de um usuario especifico.
- Validar payloads com DTOs e `class-validator`.
- Executar migrations automaticamente ao subir pelo Docker.
- Visualizar e testar a API pelo Swagger UI.
- Publicar evento `task.created` em uma fila SQS FIFO.
- Consumir eventos com um worker e enviar email via EmailJS.
- Frontend React com AppShell, MUI, Tailwind CSS, Redux e RTK Query.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| NestJS | Framework backend |
| TypeScript | Linguagem principal |
| TypeORM | ORM e migrations |
| PostgreSQL | Banco de dados relacional |
| Docker Compose | Orquestracao da API, worker, banco e LocalStack |
| Swagger / OpenAPI | Documentacao interativa |
| AWS SQS / LocalStack | Fila FIFO para eventos assincronos em ambiente local |
| EmailJS | Provedor de email transacional para notificacoes |
| React / Vite | Frontend web |
| Redux Toolkit / RTK Query | Estado global e consumo da API |
| MUI / Tailwind CSS 4 | Componentes e utilitarios visuais |
| Jest | Testes unitarios e e2e |
| ESLint / Prettier | Padronizacao e qualidade |

## Arquitetura

Fluxo principal da aplicacao:

```text
HTTP Request
  -> Controller
  -> Facade
  -> Service
  -> Repository TypeORM
  -> PostgreSQL

HTTP Response
  <- Response DTO
  <- Mapper
  <- Facade
```

Responsabilidades:

| Camada | Responsabilidade |
| --- | --- |
| Controller | Receber requisicoes HTTP, validar parametros e delegar o caso de uso |
| Facade | Coordenar o fluxo da funcionalidade e simplificar o acesso aos services |
| Service | Concentrar regras ligadas a persistencia e operacoes do dominio |
| Repository | Acesso ao banco via TypeORM |
| Entity | Mapeamento das tabelas do banco |
| DTO | Contrato de entrada, contrato de resposta e documentacao do Swagger |
| Mapper | Converter entities em DTOs de resposta |

As respostas HTTP usam DTOs de resposta, como `UserResponseDto` e `TaskResponseDto`. As entities continuam representando o banco de dados, mas nao sao usadas como contrato direto da API.

Diagrama simplificado:

```mermaid
flowchart LR
    Client[Cliente / Swagger] --> Controller[Controllers]
    Controller --> Facade[Facades]
    Facade --> Service[Services]
    Facade --> Mapper[Mappers de resposta]
    Service --> Repository[TypeORM Repository]
    Repository --> Database[(PostgreSQL)]
    Mapper --> Response[DTOs de resposta]
```

Fluxo assincrono de email:

```text
POST /tasks
  -> cria tarefa no PostgreSQL
  -> publica evento task.created na SQS FIFO
  -> email-worker consome a mensagem
  -> worker busca usuario e tarefa
  -> worker chama EmailJS
  -> EmailJS envia email
```

## Diagramas

Os diagramas foram gerados com PlantUML. Os arquivos fonte estao em `diagramas/plantuml` e as imagens renderizadas estao em `diagramas/imagens`.

Os diagramas refatorados representam a arquitetura proposta apos a auditoria
registrada em `documentacao/REVISAO_ARQUITETURAL.md`. Eles aplicam Clean
Architecture, portas e adaptadores, Transactional Outbox, consumo idempotente e
interfaces UML fornecidas/requeridas. A implementacao atual ainda nao incorpora
integralmente todas essas melhorias.

### Diagrama de arquitetura

Fonte: [diagramas/plantuml/architecture.puml](diagramas/plantuml/architecture.puml)

![Diagrama de arquitetura](diagramas/imagens/task_management_architecture.png)

### Diagrama de pacotes

Fonte: [diagramas/plantuml/packages.puml](diagramas/plantuml/packages.puml)

![Diagrama de pacotes](diagramas/imagens/task_management_packages.png)

### Diagrama de classes

Fonte: [diagramas/plantuml/class-diagram.puml](diagramas/plantuml/class-diagram.puml)

![Diagrama de classes](diagramas/imagens/task_management_class.png)

### Diagrama de componentes

Fonte: [diagramas/plantuml/components.puml](diagramas/plantuml/components.puml)

![Diagrama de componentes](diagramas/imagens/task_management_components.png)

### Diagrama de caso de uso

Fonte: [diagramas/plantuml/use-case.puml](diagramas/plantuml/use-case.puml)

![Diagrama de caso de uso](diagramas/imagens/task_management_use_case.png)

### Diagramas complementares refatorados

| Diagrama | Fonte | Imagem |
| --- | --- | --- |
| Implantacao proposta | `diagramas/plantuml/deployment.puml` | `diagramas/imagens/task_management_deployment.png` |
| Modelo de dados proposto | `diagramas/plantuml/data-model.puml` | `diagramas/imagens/task_management_data_model.png` |
| Estados da tarefa | `diagramas/plantuml/task-state.puml` | `diagramas/imagens/task_management_task_state.png` |
| Sequencia - criar usuario | `diagramas/plantuml/sequence-create-user.puml` | `diagramas/imagens/task_management_sequence_create_user.png` |
| Sequencia - criar tarefa | `diagramas/plantuml/sequence-create-task.puml` | `diagramas/imagens/task_management_sequence_create_task.png` |
| Sequencia - alterar estado | `diagramas/plantuml/sequence-update-task.puml` | `diagramas/imagens/task_management_sequence_update_task.png` |
| Comunicacao - criar tarefa | `diagramas/plantuml/communication-create-task.puml` | `diagramas/imagens/task_management_communication_create_task.png` |

Para renderizar novamente as imagens:

```powershell
docker run --rm -v "${PWD}\diagramas:/work" plantuml/plantuml -tpng -o /work/imagens /work/plantuml/architecture.puml /work/plantuml/packages.puml /work/plantuml/class-diagram.puml /work/plantuml/components.puml /work/plantuml/use-case.puml
```

## Modelo de dados

Relacionamento principal:

```text
user 1 ---- N task
```

Uma tarefa pertence a um usuario por meio da coluna `task.user_id`.

```mermaid
erDiagram
    USER ||--o{ TASK : owns
    USER {
        uuid id PK
        varchar username
        varchar email
        varchar password_hash
    }
    TASK {
        uuid id PK
        varchar title
        varchar description
        varchar status
        timestamptz expiration_date
        uuid user_id FK
    }
```

Status aceitos para tarefas:

- `TO_DO`
- `IN_PROGRESS`
- `DONE`

## Estrutura de pastas

```text
diagramas
|-- imagens
`-- plantuml
src
|-- app.controller.ts
|-- app.module.ts
|-- main.ts
|-- config
|   `-- swagger.config.ts
|-- db
|   |-- db.modules.ts
|   |-- typeOrm.migration-config.ts
|   |-- entities
|   |   |-- task.entity.ts
|   |   `-- user.entity.ts
|   `-- migrations
|-- email
|   |-- email.module.ts
|   `-- email.service.ts
|-- queue
|   |-- queue.module.ts
|   |-- sqs.service.ts
|   `-- task-events.producer.ts
|-- scripts
|   `-- wait-for-db.ts
|-- task
|   |-- task.controller.ts
|   |-- task.dto.ts
|   |-- task.facade.ts
|   |-- task.mapper.ts
|   |-- task.module.ts
|   `-- task.service.ts
|-- users
|   |-- password-hasher.service.ts
|   |-- user.module.ts
|   |-- users.controller.ts
|   |-- users.dto.ts
|   |-- users.facade.ts
|   |-- users.mapper.ts
|   `-- users.service.ts
`-- worker
    `-- email.worker.ts
```

## Como executar com Docker

Requisito:

- Docker Desktop em execucao.

Suba a API, o banco, o LocalStack e o worker:

```bash
npm run docker:up
```

Esse comando:

- Faz build da imagem da API.
- Sobe o PostgreSQL.
- Sobe o LocalStack com SQS local.
- Aguarda o banco ficar disponivel.
- Executa migrations.
- Inicia a API.
- Inicia o worker de email.

Servicos expostos:

| Servico | URL |
| --- | --- |
| API | `http://localhost:3000` |
| Swagger | `http://localhost:3000/docs` |
| PostgreSQL | `localhost:5432` |
| LocalStack / SQS | `http://localhost:4566` |

Comandos uteis:

```bash
npm run docker:logs
npm run docker:worker:logs
npm run docker:down
```

## Como executar localmente

Instale as dependencias:

```bash
npm install
```

Crie o arquivo `.env`:

```powershell
Copy-Item .env.example .env
```

Variaveis esperadas:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=task_management
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
SQS_ENDPOINT=http://localhost:4566
SQS_TASK_CREATED_QUEUE_NAME=task-created.fifo
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
EMAILJS_PRIVATE_KEY=
```

Execute as migrations:

```bash
npm run migration:run
```

Suba a API em modo desenvolvimento:

```bash
npm run start:dev
```

## Frontend

O frontend fica em `frontend/` e usa React, Vite, MUI, Tailwind CSS 4, Redux Toolkit e RTK Query.

Instale as dependencias do frontend:

```bash
npm run frontend:install
```

Suba o frontend:

```bash
npm run frontend:dev
```

URLs principais:

| Aplicacao | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| API | `http://localhost:3000` |
| Swagger | `http://localhost:3000/docs` |

O backend libera CORS para `http://localhost:5173` por padrao. Para alterar, use:

```env
CORS_ORIGIN=http://localhost:5173
```

O design system do frontend esta em [frontend/DESIGN_SYSTEM.md](frontend/DESIGN_SYSTEM.md).

## Swagger

A documentacao interativa fica em:

```text
http://localhost:3000/docs
```

Pelo Swagger voce consegue:

- Ver todos os endpoints.
- Testar criacao de usuarios.
- Testar criacao de tarefas.
- Copiar o `id` do usuario criado e usar como `userId` em tarefas.
- Listar tarefas por usuario.

## Rotas da API

### Health

| Metodo | Rota | Descricao |
| --- | --- | --- |
| GET | `/` | Verifica se a API esta online |

### Users

| Metodo | Rota | Descricao |
| --- | --- | --- |
| POST | `/users` | Cria um usuario |
| GET | `/users` | Lista usuarios |
| GET | `/users/:id` | Busca usuario por ID |
| PATCH | `/users/:id` | Atualiza usuario |
| DELETE | `/users/:id` | Remove usuario |
| GET | `/users/:userId/tasks` | Lista tarefas de um usuario |

### Tasks

| Metodo | Rota | Descricao |
| --- | --- | --- |
| POST | `/tasks` | Cria uma tarefa vinculada a um usuario |
| GET | `/tasks` | Lista tarefas |
| GET | `/tasks/:id` | Busca tarefa por ID |
| PATCH | `/tasks/:id` | Atualiza tarefa |
| DELETE | `/tasks/:id` | Remove tarefa |

## Exemplos de uso

### Criar usuario

```json
{
  "username": "allan",
  "email": "allan@example.com",
  "password": "123456"
}
```

Resposta esperada:

```json
{
  "id": "8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f",
  "username": "allan",
  "email": "allan@example.com"
}
```

### Criar tarefa vinculada ao usuario

Use o `id` retornado no cadastro do usuario como `userId`.

```json
{
  "title": "Estudar NestJS",
  "description": "Criar uma API com TypeORM",
  "status": "TO_DO",
  "expirationDate": "2026-05-20T12:00:00.000Z",
  "userId": "8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f"
}
```

Ao criar a tarefa, a API publica um evento na fila FIFO `task-created.fifo`. O worker `email-worker` consome esse evento e tenta enviar um email para o endereco cadastrado no usuario.

### Listar tarefas de um usuario

```http
GET /users/8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f/tasks
```

## Banco de dados e migrations

Executar migrations localmente:

```bash
npm run migration:run
```

Reverter a ultima migration localmente:

```bash
npm run migration:revert
```

Executar migrations dentro do container:

```bash
docker compose exec api npm run migration:run:prod
```

Migrations existentes:

| Migration | Objetivo |
| --- | --- |
| `1706392503955-task-table.ts` | Cria tabela `task` |
| `1706614677285-user-table.ts` | Cria tabela `user` |
| `1778750000000-add-user-to-task.ts` | Adiciona `task.user_id` e FK para `user.id` |
| `1778751000000-add-email-to-user.ts` | Adiciona `user.email` |

## Qualidade e testes

Comandos principais:

```bash
npm run lint
npm run build
npm run test
npm run test:e2e
```

O projeto possui:

- Teste unitario do health controller.
- Teste e2e do endpoint `GET /`.
- Build TypeScript validado pelo Nest CLI.
- Lint com correcao automatica.

## Scripts disponiveis

| Script | Descricao |
| --- | --- |
| `npm run start:dev` | Inicia a API em modo watch |
| `npm run start:prod` | Inicia a API compilada |
| `npm run start:docker` | Aguarda banco, roda migrations e inicia API |
| `npm run docker:up` | Sobe API, worker, banco e LocalStack com Docker Compose |
| `npm run docker:down` | Para os containers |
| `npm run docker:logs` | Exibe logs da API |
| `npm run docker:worker:logs` | Exibe logs do worker de email |
| `npm run frontend:install` | Instala dependencias do frontend |
| `npm run frontend:dev` | Inicia o frontend em modo desenvolvimento |
| `npm run frontend:build` | Compila o frontend |
| `npm run frontend:preview` | Abre o preview do build do frontend |
| `npm run migration:run` | Executa migrations localmente |
| `npm run migration:run:prod` | Executa migrations usando `dist` |
| `npm run migration:revert` | Reverte a ultima migration local |
| `npm run lint` | Executa ESLint |
| `npm run build` | Compila a aplicacao |
| `npm run test` | Executa testes unitarios |
| `npm run test:e2e` | Executa testes e2e |

## EmailJS e SQS FIFO

O envio de email e feito de forma assincrona:

- A API cria a tarefa e publica um evento `task.created`.
- A fila usada e FIFO.
- `MessageGroupId` recebe o `userId`, garantindo ordem por usuario.
- `MessageDeduplicationId` recebe o `taskId`, reduzindo duplicidade dentro da janela de deduplicacao da FIFO.
- O worker consome a mensagem e chama o EmailJS.

Variaveis do EmailJS:

```env
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
EMAILJS_PRIVATE_KEY=
```

No template do EmailJS, use estas variaveis:

```text
to_email
user_name
task_title
task_description
expiration_date
```

Se as variaveis do EmailJS nao estiverem configuradas, o worker registra um aviso e pula o envio. Isso permite testar SQS e worker localmente sem disparar emails reais.

## Troubleshooting

### Erro `getaddrinfo ENOTFOUND db` ou `getaddrinfo EAI_AGAIN db`

Esse erro acontece quando o hostname `db` nao pode ser resolvido.

- Rodando localmente: use `DB_HOST=localhost` no `.env`.
- Rodando com Docker Compose: use `npm run docker:up`.
- Dentro do Docker, `DB_HOST=db` funciona porque `db` e o nome do servico no `docker-compose.yml`.

### Erro de permissao ao usar Docker no Codex/terminal

Verifique se o Docker Desktop esta aberto. Depois rode novamente:

```bash
npm run docker:up
```

### Porta 3000 ou 5432 ja em uso

Pare processos locais usando essas portas ou altere o mapeamento em `docker-compose.yml`.

## Links uteis

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Swagger / OpenAPI](https://swagger.io/specification/)
- [Class Validator](https://github.com/typestack/class-validator)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Facade Pattern](https://refactoring.guru/design-patterns/facade)

## Status do projeto

Implementado:

- API REST com NestJS.
- Persistencia com PostgreSQL e TypeORM.
- Docker Compose.
- Swagger.
- Facades.
- Mappers para DTOs de resposta.
- Relacionamento usuario-tarefa.
- Fila SQS FIFO com LocalStack.
- Worker de email.
- Integracao com EmailJS.
- Testes basicos.

Proximos passos sugeridos:

- Autenticacao com JWT.
- Trocar o hash SHA-256 didatico por bcrypt ou argon2.
- Testes unitarios para services e facades.
- Paginacao em listagens.
- Filtros de tarefa por status e vencimento.
- DLQ e politica de retry para mensagens de email.
- Idempotencia mais forte no worker para evitar reenvio em reprocessamentos.
- Pipeline CI para lint, build e testes.
