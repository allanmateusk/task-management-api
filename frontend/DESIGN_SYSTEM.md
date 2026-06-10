# Design System

## Estrutura

O frontend usa um `AppShell` com sidebar escura, topbar clara fixa e area principal com fundo cinza claro.

Telas de listagem seguem:

- `PageHeader`
- `FilterBar`
- `DataTable`

Telas com acoes secundarias usam dialogs e drawers.

## Tokens

Os tokens ficam em `src/styles/globals.css`.

Principais tokens:

- `--color-primary`
- `--color-primary-hover`
- `--color-primary-subtle`
- `--color-bg`
- `--color-bg-elevated`
- `--color-fg`
- `--color-fg-muted`
- `--color-success`
- `--color-warning`
- `--color-error`
- `--color-info`

Componentes devem usar tokens CSS ou componentes de `src/components/ui`. Evite cor hardcoded dentro das telas.

## MUI e Tailwind

O MUI recebe o tema em `src/theme/theme.ts`.

O Tailwind CSS 4 e carregado em `src/styles/globals.css` e compartilha os tokens com o restante da UI.

## Componentes base

- `AppShell`: layout principal.
- `PageHeader`: breadcrumb, titulo, descricao e acoes.
- `FilterBar`: container de filtros.
- `DataTable`: tabela padronizada.
- `StatusBadge`: status visual de tarefas.
- `StatCard`: card compacto para metricas.
