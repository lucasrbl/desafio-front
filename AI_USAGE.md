# AI_USAGE

**Destaques**

- **Fluxo que mais rendeu:** pedido curto + convenções explícitas, seguido do ciclo "gerar → `tsc`/`oxlint`/testes → corrigir".
- **Principal rejeição:** mapeamento de erros 400 campo a campo, removido por complexidade desproporcional.

## 1. Ferramentas e etapas

Ferramenta de IA utilizada: **Claude Code**, com o modelo **Claude Sonnet 5.5**, em todas as etapas:

| Etapa | Uso da IA |
| --- | --- |
| Setup do projeto | Criação inicial de um projeto Vite com Tailwind, TanStack Query, Axios e yarn. |
| Camada de dados | Tipos, services e hooks de `listAds` (GET) e `createAd` (POST). |
| Interface | Telas, rotas e componentes a partir da imagem de referência (handoff); layout responsivo. |
| Formulário e modal | `react-hook-form` + `zod`, Radix Dialog, Font Awesome. |
| Card | Componente `AdCard`, composto por: imagem, badge da categoria, componente de exibição da descrição, título, preço, localização, com "Local não informado" quando um novo anúncio é criado e data relativa. Layout responsivo: horizontal com miniatura no mobile e vertical a partir de 640px. |
| Testes | Configuração do Vitest, escrita dos testes, mocks compartilhados, cobertura. |
| Documentação | `README` |

## 2. Prompts e fluxos que funcionaram

1. **Pedido curto para o esqueleto:** "Crie um projeto vite/react com tailwindcss, tanstack query, react-router, axios e yarn.
2. **Especificações e convenções.** Enviei um exemplo de response, de erros e regras dos endpoints, junto com as convenções, como por exemplo: service só bate no endpoint, hook devolve os dados, nomes de tipos, JSDoc só em services/utils
3. **Imagem de referência + regras de estrutura.** Anexei o design e defini como o código deveria ser organizado; a IA montou telas, componentes e rotas de uma vez.
   - **Organização em camadas (pastas):** `pages` (telas), `routes` (mapeamento de caminhos), `components` (UI reutilizável), `hooks` (React Query), `services` (chamadas HTTP), `utils` (funções puras), `validators` (schemas), `constants`, `types` e `test` (setup e mocks).
   - **Uma pasta por unidade**, com o nome do componente, serviço, hook ou util e um arquivo `index.tsx` (componentes, por conterem JSX) ou `index.ts`, mais os testes em `__tests__/index.test.ts(x)` ao lado.
   - **Exportação em barrel:** as camadas com várias unidades têm um `index.ts` que as reexporta (`@/components`, `@/hooks`, `@/services`, `@/utils`, `@/validators`), e os imports usam o alias `@` e os barrels, sem caminhos relativos profundos.
4. **Ciclo "gerar → typecheck/lint/teste → corrigir".** Cada etapa terminava com `tsc -b`, `oxlint` e `vitest run`; falhas voltavam para a IA.
5. **Correções curtas e diretas** Troca no nomes de props, padronização de testes unitários (seguir o padrão do projeto na implementação de testes) funcionaram melhor que reexplicar o contexto. Quando havia mais de um caminho, a IA propôs opções com prós e contras e eu decidi (ex.: skeleton apenas em consulta nova).
6. **Verificação no navegador tanto da IA, quanto minha** a cada mudança visual, contra a API real.

## 3. O que a IA gerou e foi rejeitado ou corrigido

### O pedido

| O que a IA gerou | O que pedi e por quê |
| --- | --- |
| JSDoc no hook `useListAds`. | Remover: Como padrão, apenas serviços precisam de documentação. |
| `AdsRequestType` com `q`, `category`, `page` e `pageSize`. | Usar `URLSearchParams` direto no `listAds`, para os filtros não ficarem presos aos tipos. |
| Alias estreito `@modules`. | Alias amplo (`@` → `src`). |
| Validação manual do formulário (`utils/adForm`) descartado. | Usar `zod` (pasta `validators`) e `react-hook-form`, para simplificar. |
| Modal escrito à mão (portal, foco, Esc, trava de rolagem). | Utilização do Dialog do Radix para simplificação.|
| **Mapeamento das mensagens de erro recebidas quando um campo não segue o formato esperado** (`mapServerErrors`, prop `serverErrors`). | Entendi que adicionava complexidade alta para pouco ganho. Mantive uma validação dos campos no front, com as mensagens de erro exibidas para o usuário, segundo o que o back retorna. |
| Imagem quebrada mostrando só o texto alternativo. | `onError` com imagem substituta (SVG local). |
| Componente de exibição da descrição com o ícone sobre um fundo. | Pedi **ajustes visuais para facilitar a visualização do componente**. |
| **`keepPreviousData` na listagem** (decisão da própria IA), que mantinha dados antigos e só esmaecia a lista. | O skeleton não aparecia. Removido; consulta nova cai no skeleton e o cache continua instantâneo. |
| Testes de `CreateAdModal` e `AdsListPage` com `vi.mock` automático e `vi.mocked`. | Seguir o padrão do projeto: `vi.hoisted` + factory, retorno no `beforeEach`, falha com `mockImplementation`. |

## 4. Como validei o que foi gerado

**Verificado:**

- **A cada alteração, rodei `yarn test:coverage`, `yarn build` e `tsc` para ver se algo quebrou:**
  - **Testes unitários** com cobertura mínima de 90% imposta no comando: **137 testes (24 arquivos)** passando, repetidos várias vezes (hooks, componentes, páginas e funções puras). Cobertura: 100% instruções, 98,87% branches, 100% funções e 100% linhas.
  - **`tsc -b` e `vite build`** sem erros, e `oxlint` sem avisos.
- **Testes manuais na aplicação**, conferindo se cada funcionalidade se comporta como esperado (desktop e dispositivo móvel): listagem de anúncios, filtros pela URL, busca com debounce, paginação, exibição do skeleton, criação de anúncios, além de um console sem erros.
- **Consulta ao que o back retorna** chamadas diretas à API para conferir o formato das respostas.
- **Revisão manual do diff antes de cada commit**
