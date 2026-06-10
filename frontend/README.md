# Task Management Web

Frontend React para consumir a Task Management API.

## Stack

- React + Vite
- TypeScript
- MUI
- Tailwind CSS 4
- Redux Toolkit
- RTK Query
- Lucide React

## Como rodar

Na raiz do projeto:

```bash
npm run frontend:install
npm run frontend:dev
```

URL local:

```text
http://localhost:5173
```

Por padrao, o frontend chama a API em:

```text
http://localhost:3000
```

Para trocar a URL da API, crie `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

## Padrao visual

O padrao visual esta documentado em [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
