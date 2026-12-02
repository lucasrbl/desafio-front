# Mercado Local

Listagem de anúncios com busca, filtro por categoria, paginação e criação de anúncio em modal.

**Stack:** Vite · React 19 · TypeScript · Tailwind v4 · React Query · Axios · React Router · react-hook-form + zod · Radix UI · Font Awesome · Vitest + Testing Library.

## Como rodar

Requer Node ≥ 22 e a API em execução (padrão `http://localhost:8788`).

```bash
cp .env.example .env.local   # ajuste VITE_API_URL se necessário
yarn install
yarn dev
```

| Comando | O que faz |
| --- | --- |
| `yarn dev` | Servidor de desenvolvimento |
| `yarn build` | Typecheck (`tsc -b`) e build de produção |
| `yarn lint` | `oxlint` |
| `yarn test` | Testes (Vitest) |
| `yarn test:coverage` | Testes com cobertura; falha abaixo de 90% |

## Destaques

- **Filtros na URL** (`q`, `category`, `page`): link compartilhável e botão Voltar funcionando. Busca com debounce de 400 ms.
- **Criação em modal por rota** (`/anuncios/novo`): a listagem continua montada por trás e os filtros são preservados ao abrir e fechar.
- **Formulário com `react-hook-form` + `zod`:** o schema valida e já converte o payload (`trim`, preço em `number`). Falhas do servidor mostram um banner com "Tentar enviar novamente" e preservam os dados digitados.
- **Skeleton só em consultas novas;** o que já está em cache aparece na hora e é atualizado em segundo plano.
- **Card:** ícone de informação com a descrição (5 linhas e "Ler mais"), imagem substituta quando a original falha e data relativa ("Hoje, 10:30", "Ontem", "Há um mês").
- **Responsivo:** abaixo de 640px, filtro em `select`, lista em 1 coluna e card compacto.

## Estrutura

```
src/
  components/  uma pasta por componente (index.tsx + __tests__)
  constants/   categorias
  hooks/       React Query (useListAds, useCreateAd)
  pages/       AdsListPage
  routes/      mapeamento de rotas
  services/    chamadas HTTP (sem lógica de UI)
  utils/       formatAdDate, formatPrice
  validators/  schema zod do formulário
  test/        setup e mocks compartilhados
```

Decisões, alternativas descartadas e premissas estão em [DECISIONS.md](DECISIONS.md); o uso de IA, em [AI_USAGE.md](AI_USAGE.md).
