# DECISIONS

**Destaques**

1. **Estado da listagem na URL** (`q`, `category`, `page`): link compartilhável e botão Voltar funcional.
2. **Modal por rota aninhada** (`/anuncios/novo`) sobre Radix Dialog: filtros preservados e foco devolvido ao fechar.
3. **Schema zod único** que valida e transforma o payload (`trim`, preço → `number`), tipado contra o contrato da API.
4. **Erros do servidor sem mapeamento por campo**: banner único, dados preservados, mensagens do schema em português.
5. **Skeleton apenas em consultas novas** (sem `keepPreviousData`); o cache aparece na hora e é atualizado em segundo plano.
6. **Card resiliente**: imagem substituta em `onError` e descrição acessível também por toque.
7. **Cobertura mínima de 90% imposta** por `yarn test:coverage` (medido: 100% / 98,87% branches / 100% / 100%).

---

## 1. Decisões técnicas, alternativas e por que foram descartadas

### Stack e estrutura

| Decisão | Alternativas | Motivo do descarte |
| --- | --- | --- |
| Vite + React + **TypeScript** | JavaScript puro | Os contratos da API (anúncio, paginação, erro 400) passam a ser checados pelo compilador. |
| **Tailwind v4** (`@tailwindcss/vite`) | Tailwind v3 + PostCSS + `tailwind.config.js` | A v4 dispensa config e PostCSS. |
| **Service** (só HTTP) + **hook** (React Query) por endpoint | `fetch` no componente; `useEffect` + `useState` | Misturaria rede, cache e UI. Separado, o service é testável sem React e o hook cuida de cache, loading e erro. |
| Alias `@` → `src` | Imports relativos; alias estreito `@modules` | Relativos quebram ao mover arquivos; o alias estreito foi a 1ª versão e ficou limitado. |
| Uma pasta por componente/service/hook com `index.ts(x)` e `__tests__/` ao lado | Arquivos soltos; `components` plano | Convenção pedida. `index.tsx` (não `.ts`) porque há JSX. |

### Estado e dados

- **Filtros na URL** (`useSearchParams`); o `URLSearchParams` vai direto ao `listAds`.
  - Descartado `useState`: perde filtros ao recarregar e não gera link compartilhável.
  - Descartado store global (Zustand): infraestrutura demais para três valores.
- **`queryKey` com `params?.toString()`**: o React Query compara por valor serializado; o objeto `URLSearchParams` é mutável.
- **Sem `placeholderData: keepPreviousData`**: consulta nova mostra o skeleton. Com ele, a página anterior ficava na tela esmaecida e o skeleton nunca aparecia ao trocar de categoria. Consulta em cache (`gcTime` 10 min) aparece na hora, com a lista esmaecida (`aria-busy`) durante o refetch.
- **`useCreateAd` invalida `['ads']`** no sucesso, para a listagem refletir o novo anúncio.

### Busca

- **Debounce de 400 ms no `onChange` do `SearchInput`.**
  - Descartado `useEffect` sincronizando input e URL: `setSearchParams` muda de identidade a cada navegação (risco de loop) e o Voltar reescreveria a busca.
  - Descartado buscar só no Enter/botão: o design não tem botão de busca.
- Texto enviado com `trim()`; busca vazia remove `q`.
- Ao limpar filtros, o input remonta com o valor inicial guardado em estado (reler a URL no remount trazia o texto antigo). Bug pego pelo teste da página.

### Modal de criação

- **Rota aninhada `/anuncios/novo`**, renderizada pelo `<Outlet />` com a listagem montada por trás.
  - Descartado `isOpen` local: sem URL, Voltar não fecha, sem link compartilhável.
  - Descartado `?modal=criar`: a listagem repassa a query string à API, e parâmetro desconhecido pode gerar `400`.
- **Filtros preservados** ao abrir (botão do header) e ao fechar.
- **`@radix-ui/react-dialog`** (`components/Modal`): portal, `aria-modal`, Esc, clique no fundo, trava de rolagem e armadilha de foco vêm do Radix. Fica sempre `open`, pois a rota controla a abertura; `onOpenChange(false)` vira `onClose`.
  - **Foco restaurado manualmente** em `onCloseAutoFocus`: o Radix só devolve o foco ao `Trigger`, que não existe aqui.
  - `description` obrigatória, para evitar o aviso de acessibilidade do Radix.
  - Descartado `<dialog>` nativo: o jsdom não implementa `showModal`. Descartada a versão feita à mão (mais código e mais risco de a11y).
- **Font Awesome** (`faXmark` por import nomeado, tree-shaken; conferido no build). Ícone decorativo; o nome acessível é o `aria-label="Fechar"`.
- Em caso de sucesso o modal fecha e a lista atualiza pela invalidação.

### Card do anúncio

- **Descrição por ícone de informação** (`AdDescriptionInfo`, `@radix-ui/react-hover-card`): hover/foco mostra 5 linhas (`line-clamp-5`); "Ler mais" expande (máx. 15 rem, com rolagem, pois a API aceita 2000 caracteres) e fechar volta às 5 linhas.
  - "Ler mais" só aparece se houve corte real (`scrollHeight > clientHeight`).
  - O `HoverCard` não abre por toque, então o clique também abre (`open` controlado); sem isso a descrição seria inacessível no celular.
  - Descartado `title=""`: não limita linhas, não tem botão e não funciona em toque.
- **Imagem quebrada → SVG local** (`assets/image-placeholder.svg`) via `onError`. Local para não depender da rede; fundo escuro para o ícone branco de informação permanecer visível.

### Formulário de criação

- **`react-hook-form` + `zod`** (`@hookform/resolvers`). O schema (`validators/adForm/schema.ts`) valida **e** transforma (`trim`, preço → `number`), então `handleSubmit` já entrega o payload. Tipado com `satisfies z.ZodType<AdsCreateRequestType, AdsFormValuesType>`: o `tsc` acusa divergência do contrato da API.
  - `mode`/`reValidateMode: 'onBlur'`: valida ao sair do campo e no submit; `clearErrors` no `onChange` remove o erro ao editar. Sem `reValidateMode`, o RHF revalidaria a cada tecla após o 1º submit.
  - Contadores com `useWatch` (o React Compiler não memoiza `watch`).
  - Descartada validação manual (`utils/adForm`): mais código para as mesmas regras.
- **Regras espelham a API:** título 10–100 após `trim`, descrição ≤ 2000, preço > 0, categoria obrigatória, URL http/https.
- **Erros do servidor não são mapeados por campo.** Qualquer falha do `POST` (400, 413, 500, rede) mostra o banner "Falha ao salvar anúncio" com "Tentar enviar novamente", preserva os dados e some ao editar um campo. Mapear `details[].field` exigia converter a resposta, mesclar com o estado do formulário e limpar na edição, complexidade desproporcional, já que o cliente valida as mesmas regras antes de enviar. **Risco:** se a regra do back mudar, o schema precisa ser atualizado à mão.
- **Preço como `input` de texto** (`inputMode="decimal"`), aceitando `350`, `350,50` e `350.5`; `1.250,00` é rejeitado de propósito (o texto de apoio pede "apenas valor numérico"). Descartado `type="number"`: depende do locale, aceita `e` e altera o valor com a roda do mouse.

### Testes

- **Vitest + Testing Library + user-event + jsdom.** `jsdom` fixado na v26: a mais recente exige Node ≥ 22.22.2 (local: 22.21.1); descartado `--ignore-engines` para não esconder a incompatibilidade.
- **Mocka-se o service, não o hook**, para provar a integração página → hook → service.
- **Padrão de mock de service** (hooks, `CreateAdModal`, `AdsListPage`): `vi.fn()` não tipado criado com `vi.hoisted` e exposto por factory de `vi.mock` só com a função usada; retorno por `mockReturnValue` **sem `Promise.resolve`** (o React Query aceita funções síncronas); falha via `mockImplementation` lançando; padrão definido uma vez no `beforeEach` (com `mockReset()`). Exceção: o caso "carregando" usa uma `Promise` que nunca resolve. Descartados `vi.mock` automático + `vi.mocked` e `vi.spyOn` no export.
- **Mais de 2 `vi.fn` por arquivo:** agrupados num objeto `mocks` (`vi.hoisted`) e `vi.clearAllMocks()` no `beforeEach`.
- **Erros realistas:** fábricas em `src/test/mocks` montam `AxiosError` reais (`response.status`/`data`), com mensagens conferidas na API em execução (`validation_error`, `invalid_json`, `not_found`, `internal_error`, `Network Error`). O `413` não tem corpo, pois a API fecha a conexão.
- **Cobertura ≥ 90%** (4 métricas) imposta pelo `yarn test:coverage`. Fora do cálculo: testes, `src/test`, tipos, `services` (mockados nos testes de hook/página), `routes` (só mapeiam caminhos), `validators` (declarativo, exercitado pelos testes do `AdForm`/`CreateAdModal`), `App.tsx` e `main.tsx`. Lista única em `excludedFromTests` (`vite.config.ts`), usada também na descoberta de testes.
- Testadas também as funções puras `formatAdDate` e `formatPrice` (onde a lógica é mais fácil de errar).

---

## 2. Requisitos ambíguos e interpretação

| Ponto ambíguo | Interpretação | Por quê / risco |
| --- | --- | --- |
| **Lista de categorias** | Fixa em `constants/categories.ts`, com os 6 ids da API: `eletronicos`, `moda`, `veiculos`, `esportes`, `casa-decoracao`, `instrumentos-musicais`. | Não existe endpoint de categorias (`/v1/categories` → 404). Ids conferidos pelo `400` da API, que lista os valores aceitos. Nova categoria exige atualizar a lista. |
| **Rota da listagem** | `GET /v1/ads`, igual à criação. | A especificação omitia o prefixo; confirmado depois. |
| **Onde fica o formulário** | Modal sobre a listagem, aberto pelo "Criar anúncio" do header. | Pedido posterior à 1ª versão (página própria); mantém o usuário na lista. |
| **`location` pode ser `null`** | Sem campo no formulário; o card mostra "Local não informado". | O design não tem o campo; a especificação diz que virá em outra requisição. |
| **Busca sem acento/caixa** | Responsabilidade da API; o front repassa o texto. | A especificação coloca a regra no servidor. |
| **`page` além da última** | A API devolve `200` com `data: []`; o front mostra o estado vazio com "Ver todos os anúncios" (limpa filtros). | Caso de borda raro. |
| **Datas relativas** | "Hoje, HH:mm", "Ontem", "Há N dias" (`date-fns`, dias de calendário no fuso do navegador). Meses/anos exatos (mesmo dia do mês) viram "Há um mês", "Há dois meses", "Há um ano"; senão segue em dias ("Há 45 dias"). Números até onze por extenso. | Inferido do design; meses e anos foram pedidos depois. |
| **Mobile** | Abaixo de 640px: categoria em `select`, lista em 1 coluna, card compacto (miniatura quadrada). Acima: menu de opções, card vertical, 2 ou 4 colunas. | A foto grande do design mobile ocupava quase a tela e as 7 opções ocupavam 4 linhas. Menu e select coexistem no DOM e o CSS escolhe. Paginação "Pág. 1 de 3" do mobile não foi reproduzida. |
| **Contador de caracteres** | Conta o texto cru; a validação usa o texto após `trim`. | O design mostra o contador, mas a regra de 10–100 é após `trim`. |

---

## 3. Tempo e o que faria diferente

**Tempo aproximado (relógio, incluindo pausas e esperas):** ~5 h na construção inicial (26/11) e ~4 h nos refinamentos (01 e 02/12: formulário com zod/RHF, Radix, ícones, skeleton, descrição no card, padrão de mocks e documentação), cerca de **6h no total**. O tempo efetivo de trabalho é menor.

**Com mais tempo eu faria:**

- Consumir um endpoint de categorias, em vez da lista fixa.
- Testes de ponta a ponta (Playwright); a API real foi usada só em verificações manuais.
- Fechar o visual contra o design: ícone de busca, tipografia, cores exatas e paginação "Pág. 1 de 3" no mobile.
- Acessibilidade: foco no primeiro campo inválido ao enviar e `aria-live` para anunciar o número de resultados.
- Tela de detalhe do anúncio e tela de sucesso, em vez de só voltar à listagem.
- Rodar `yarn test:coverage` no CI, para a trava de 90% bloquear merges.
- **MSW** (Mock Service Worker) para testes e desenvolvimento locais, caso a API real fosse usada: interceptar as requisições HTTP em vez de mockar os services, o que exercitaria também o Axios e o tratamento de erros.
- **Testes e2e** cobrindo os fluxos principais (listar, filtrar, paginar e criar anúncio), apoiados no MSW ou em uma API de teste.
- **Padrão visual de componentes** (por exemplo botão e inputs), com componentização, para simplificar e padronizar o desenvolvimento e a apresentação; hoje as classes do Tailwind se repetem em botões e campos.
- **Experiência mobile mais detalhada**, além do layout responsivo atual (miniatura, `select` de categoria, paginação compacta).
- **Scripts de envio de dados ao GA** (Google Analytics), por exemplo busca, filtro por categoria e criação de anúncio.
- **Contextos** (React Context) para armazenar informações compartilhadas entre componentes.
- **Análise e uso de lazy loading** nos componentes (`React.lazy` e `Suspense`), por exemplo no modal de criação e no formulário, para reduzir o bundle inicial.
