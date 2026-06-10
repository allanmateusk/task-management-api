# Revisao Arquitetural e Auditoria UML

## Escopo

Esta revisao confronta:

- o codigo implementado da API, frontend e worker;
- todos os diagramas em `diagramas/plantuml`;
- o padrao oficial de modelagem em `diagramas/exemplos`;
- os principios de Clean Architecture, SOLID, baixo acoplamento e alta coesao.

Os diagramas refatorados representam a **arquitetura proposta**. Onde ela difere da
implementacao atual, a diferenca e intencional e esta registrada neste documento.

## Diagnostico

| ID | Problema encontrado | Impacto | Solucao proposta |
|---|---|---|---|
| D-01 | `TaskFacade` depende diretamente de `UsersService`. | Acopla dois modulos por classes internas e dificulta testes, substituicao e evolucao independente. | Introduzir `UserExistencePort`, requerido por Tasks e fornecido por um adaptador do modulo Users. |
| D-02 | `TaskFacade` depende diretamente de `TaskEventsProducer`/SQS. | A aplicacao conhece infraestrutura e viola Dependency Inversion. | Introduzir `TaskEventPublisherPort` e implementar um adaptador de outbox. |
| D-03 | A tarefa e salva antes da publicacao; falhas da fila sao apenas registradas. | Pode existir tarefa criada sem notificacao, sem mecanismo confiavel de recuperacao. | Gravar tarefa e evento de outbox na mesma transacao; publicar de forma assincrona. |
| D-04 | O worker inicializa `AppModule` e reutiliza `TaskService`, `UsersService`, `SqsService` e `EmailService`. | O processo worker fica acoplado a toda a API e ao banco operacional. Escalar ou implantar isoladamente fica mais dificil. | Criar bootstrap e modulo proprios para Notifications Worker, consumindo evento versionado e usando portas dedicadas. |
| D-05 | `SqsService` mistura criacao da fila, publicacao, consumo e confirmacao. | Responsabilidade ampla, testes complexos e pouca clareza das interfaces fornecidas. | Separar `EventPublisher`, `EventConsumer` e provisionamento de infraestrutura. |
| D-06 | `EmailService` e um adaptador concreto, mas e apresentado como servico de dominio/aplicacao. | Confunde regra de negocio com integracao externa. | Modelar `EmailSenderPort` e `EmailJsAdapter`. |
| D-07 | Entidades TypeORM sao usadas como modelo central nos services. | Dominio fica dependente do ORM e das decisoes de persistencia. | Separar entidades de dominio e entidades de persistencia, com mappers nos adaptadores. |
| D-08 | Facades, services, mappers e DTOs nao possuem fronteiras arquiteturais claras. | As responsabilidades parecem camadas, mas continuam acopladas a NestJS, TypeORM e DTOs HTTP. | Organizar cada dominio em `domain`, `application` e `infrastructure`. |
| D-09 | `UsersService.update` recebe `email`, mas nao o aplica. | Contrato HTTP e comportamento implementado divergem. | Corrigir o caso de uso e adicionar teste de regressao. |
| D-10 | Senhas usam SHA-256 sem salt adaptativo. | Risco de seguranca e baixa resistencia a ataques offline. | Implementar `PasswordHasherPort` com Argon2 ou bcrypt. |
| D-11 | Nao ha autenticacao/autorizacao. | Qualquer cliente com acesso pode administrar todos os dados. | Adicionar modulo Identity/Auth e politicas de autorizacao antes de exposicao publica. |
| D-12 | Nao ha DLQ, backoff explicito nem idempotencia persistente no worker. | Mensagens problematicas podem ser reprocessadas indefinidamente ou gerar emails duplicados. | Adicionar DLQ, retry com backoff e `ProcessedEventRepositoryPort`. |
| D-13 | API, frontend e worker nao apresentam observabilidade arquitetural. | Falhas distribuidas sao dificeis de correlacionar e diagnosticar. | Padronizar correlation ID, logs estruturados, metricas e traces. |
| D-14 | O frontend concentra todos os endpoints em um unico `services/api.ts`. | Crescimento aumenta conflitos e reduz coesao por funcionalidade. | Dividir APIs, tipos e componentes por feature, mantendo um cliente base compartilhado. |
| D-15 | Diagramas de arquitetura, componentes e pacotes repetiam os mesmos elementos em niveis misturados. | Poluicao visual e dificuldade para entender qual pergunta cada diagrama responde. | Dar foco unico a cada diagrama: contexto/camadas, componentes/portas, pacotes/dependencias. |
| D-16 | O diagrama de componentes usava conexoes diretas e nao mostrava provided/required interfaces. | Nao evidencia contratos nem Dependency Inversion; baixa aderencia UML. | Representar portas fornecidas e requeridas conforme o exemplo oficial. |
| D-17 | O diagrama de classes misturava DTOs, controllers, infraestrutura, worker e entidades. | Excesso de linhas e pouca utilidade para compreender o dominio. | Focar classes no modelo de dominio e portas principais; remover detalhes de framework. |
| D-18 | O caso de uso tratava worker, Swagger e validacoes internas como atores/casos de uso de negocio. | Confunde objetivos dos atores com detalhes tecnicos. | Manter atores externos e objetivos de negocio; mover detalhes tecnicos para componentes e sequencias. |
| D-19 | O diagrama de estados mostrava transicoes que a implementacao nao restringe. | Pode levar o leitor a acreditar que existe uma maquina de estados validada. | Marcar como politica proposta e adicionar `TaskStatusPolicy`. |
| D-20 | Sequencias acessavam `PostgreSQL` diretamente a partir de services e omitiam interfaces/erros. | Escondem repositorios, transacoes e cenarios alternativos relevantes. | Mostrar portas, adaptadores, transacao, outbox e blocos `alt`/`opt`. |
| D-21 | O diagrama de implantacao nao representava DLQ, outbox relay, observabilidade e limites de processos. | Representacao insuficiente para discutir resiliencia e escalabilidade. | Incluir processos, filas, DLQ, banco/outbox e stack de observabilidade. |
| D-22 | O modelo de dados permitia `task.user_id` nulo, embora a API exija usuario. | Invariante de negocio nao e garantida pelo banco. | Tornar `user_id` NOT NULL apos migracao dos dados existentes. |

## Auditoria por Diagrama

### Arquitetura

O diagrama anterior misturava implantacao, scripts, classes internas e fluxo de
resposta. A nova versao apresenta quatro zonas: canais, adaptadores de entrada,
aplicacao/dominio e adaptadores de saida. Isso torna a regra de dependencia
visivel e elimina detalhes que pertencem ao diagrama de implantacao.

### Componentes

O diagrama anterior possuia muitas dependencias concretas e nenhuma interface
UML fornecida/requerida. A nova versao explicita:

- `TaskApi`, `UserApi` e `NotificationConsumer` como interfaces fornecidas;
- `TaskRepositoryPort`, `UserRepositoryPort`, `UserExistencePort`,
  `TaskEventPublisherPort`, `EmailSenderPort` e `ProcessedEventRepositoryPort`
  como interfaces requeridas;
- adaptadores concretos fornecendo as portas de saida.

### Pacotes

O diagrama anterior reproduzia arquivos e classes, causando cruzamentos e
mistura entre modulo e camada. A nova versao mostra dependencias permitidas e
aponta a regra: dominio nao depende de aplicacao ou infraestrutura; aplicacao
depende do dominio; infraestrutura depende das portas da aplicacao.

### Classes

O diagrama anterior era um inventario de implementacao. A nova versao foca
agregados, value objects, eventos e interfaces, tornando invariantes e contratos
centrais compreensiveis.

### Casos de Uso

Worker, Swagger e validacao de usuario foram removidos como objetivos de negocio.
O provedor de email permanece como ator secundario apenas no caso de notificacao.

### Sequencia e Comunicacao

Os fluxos agora representam a arquitetura proposta: requisicao sincronica,
transacao com outbox, publicacao posterior, consumo idempotente e tratamento de
falha com retry/DLQ.

### Estados

O novo diagrama deixa explicito que as transicoes sao uma politica proposta e
diferencia conclusao, reabertura e cancelamento. Vencimento permanece uma
condicao calculada pela data, evitando criar um estado persistido redundante.

### Implantacao

O novo diagrama separa API, relay e worker como unidades escalaveis, adiciona
DLQ e observabilidade e preserva PostgreSQL como fonte transacional.

## Melhorias Arquiteturais

1. Adotar monolito modular com fronteiras explicitas para `users`, `tasks` e
   `notifications`.
2. Aplicar Clean Architecture dentro de cada modulo.
3. Substituir dependencias concretas entre modulos por portas.
4. Implementar Transactional Outbox para publicacao confiavel.
5. Criar processo Outbox Relay independente e escalavel.
6. Criar worker de notificacoes com modulo de composicao proprio.
7. Versionar eventos de integracao, por exemplo `TaskCreatedV1`.
8. Incluir no evento o snapshot minimo necessario para notificacao, evitando
   consultas ao banco operacional pelo worker.
9. Implementar idempotencia, retries e DLQ.
10. Separar entidades de dominio de entidades TypeORM.
11. Tornar `task.user_id` obrigatorio no banco.
12. Dividir o frontend por features e clientes de API coesos.
13. Adicionar testes por camada e testes de contrato dos eventos.
14. Adicionar observabilidade com correlation ID, metricas e tracing.

## Nova Estrutura do Projeto

```text
apps/
|-- api/
|   |-- main.ts
|   `-- api.module.ts
|-- outbox-relay/
|   |-- main.ts
|   `-- outbox-relay.module.ts
`-- notification-worker/
    |-- main.ts
    `-- notification-worker.module.ts

src/
|-- modules/
|   |-- users/
|   |   |-- domain/
|   |   |   |-- user.ts
|   |   |   `-- user.repository.port.ts
|   |   |-- application/
|   |   |   |-- commands/
|   |   |   |-- queries/
|   |   |   |-- ports/password-hasher.port.ts
|   |   |   `-- ports/user-existence.port.ts
|   |   `-- infrastructure/
|   |       |-- inbound/http/
|   |       `-- outbound/
|   |           |-- persistence/typeorm/
|   |           `-- security/argon2-password-hasher.ts
|   |-- tasks/
|   |   |-- domain/
|   |   |   |-- task.ts
|   |   |   |-- task-status.ts
|   |   |   `-- events/task-created.event.ts
|   |   |-- application/
|   |   |   |-- commands/
|   |   |   |-- queries/
|   |   |   `-- ports/
|   |   |       |-- task-repository.port.ts
|   |   |       |-- user-existence.port.ts
|   |   |       `-- task-event-publisher.port.ts
|   |   `-- infrastructure/
|   |       |-- inbound/http/
|   |       `-- outbound/persistence/typeorm/
|   `-- notifications/
|       |-- domain/
|       |-- application/
|       |   |-- handle-task-created.use-case.ts
|       |   `-- ports/
|       |       |-- email-sender.port.ts
|       |       `-- processed-event-repository.port.ts
|       `-- infrastructure/
|           |-- inbound/sqs/
|           `-- outbound/
|               |-- emailjs/
|               `-- persistence/typeorm/
|-- shared/
|   |-- domain/
|   `-- infrastructure/
|       |-- database/
|       |-- messaging/
|       |-- observability/
|       `-- config/
`-- migrations/

frontend/src/
|-- app/
|-- shared/
|   |-- api/
|   |-- ui/
|   `-- lib/
`-- features/
    |-- dashboard/
    |-- tasks/
    |   |-- api/
    |   |-- components/
    |   |-- model/
    |   `-- pages/
    `-- users/
        |-- api/
        |-- components/
        |-- model/
        `-- pages/

test/
|-- unit/
|-- integration/
|-- contract/
`-- e2e/
```

## Comparacao

| Aspecto | Arquitetura atual | Arquitetura proposta |
|---|---|---|
| Organizacao | Pastas por recurso e infraestrutura global | Modulos de dominio com camadas internas |
| Dependencias | Classes concretas entre modulos | Portas e adaptadores |
| Dominio | Entidades TypeORM como modelo central | Dominio independente do ORM |
| Eventos | Publicacao best-effort apos salvar | Transactional Outbox |
| Worker | Reutiliza o `AppModule` e services da API | Aplicacao independente orientada a evento |
| Resiliencia | Sem DLQ/idempotencia persistente | Retry, DLQ e idempotencia |
| Componentes UML | Conexoes diretas | Interfaces provided/required |
| Escalabilidade | API e worker parcialmente separados | API, relay e worker escalaveis independentemente |
| Frontend | Cliente de API centralizado | Organizacao por feature |
| Testabilidade | Dependencias concretas e framework-centricas | Casos de uso testaveis por portas |

## Justificativas Tecnicas

- **Dependency Inversion:** casos de uso dependem de contratos, nao de TypeORM,
  SQS ou EmailJS.
- **Transactional Outbox:** resolve a janela de inconsistencia entre commit no
  banco e publicacao do evento sem exigir transacao distribuida.
- **Eventos versionados:** permitem evoluir produtores e consumidores de forma
  controlada.
- **Worker desacoplado:** reduz o conjunto de dependencias carregadas, facilita
  escalabilidade e impede acesso indevido a services internos da API.
- **Modulos por dominio:** aumenta coesao e reduz o custo cognitivo para novos
  desenvolvedores.
- **Diagramas focados:** cada visao responde a uma pergunta e reduz redundancia,
  cruzamento de linhas e ambiguidade.
