# Comparativo de cobertura

## Resultados gerais

| Métrica | Word | Inicial reproduzida | Final | Ganho |
|---|---:|---:|---:|---:|
| Statements | 78,77% | 78,77% (167/212) | 100% (212/212) | +21,23 p.p. |
| Branches | 70,00% | 70,00% (63/90) | 100% (90/90) | +30,00 p.p. |
| Functions | 86,36% | 86,36% (19/22) | 100% (22/22) | +13,64 p.p. |
| Lines | 80,48% | 80,48% (165/205) | 100% (205/205) | +19,52 p.p. |

| Execução | Suítes aprovadas/total | Testes aprovados | Testes reprovados | Testes totais | Tempo |
|---|---:|---:|---:|---:|---:|
| Registro original no Word | 4/4 | 40 | 0 | 40 | 11,584 s |
| [Inicial reproduzida](cobertura-inicial.txt) | 4/4 | 40 | 0 | 40 | 5,36 s |
| [Final](cobertura-final.txt) | 8/8 | 79 | 0 | 79 | 5,292 s |
| [Repetição final](cobertura-estabilidade.txt) | 8/8 | 79 | 0 | 79 | 3,419 s |

As duas execuções finais tiveram os mesmos percentuais por arquivo. A medição inicial coincide com o registro do Word em cobertura e contagem de testes. Seu tempo foi 6,224 s menor. As condições da execução do Word, como o estado do cache do Jest, a carga da máquina e a latência do banco, não estão disponíveis para atribuir a diferença. Os tempos descrevem cada execução e não constituem uma medição de desempenho.

Após a publicação das evidências, uma execução reproduzida mostrou 100% de cobertura, 79 testes aprovados e 6 reprovados em 4 suítes extras. O Jest descobria as cópias em `docs/coverage/depois/`, cujos imports relativos falhavam. As medições finais acima foram refeitas com os arquivos de evidência presentes e com a descoberta corrigida. As oito suítes reais foram executadas integralmente.

## Resultados por arquivo

Cada célula mostra o percentual inicial, o final e o ganho em pontos percentuais. Os nomes dos arquivos são relativos a `src/`.

| Arquivo | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| `server.js` | 89,65 → 100 (+10,35) | 75,00 → 100 (+25,00) | 33,33 → 100 (+66,67) | 89,65 → 100 (+10,35) |
| `config/prisma.js` | 93,33 → 100 (+6,67) | 68,75 → 100 (+31,25) | 100 → 100 (0) | 100 → 100 (0) |
| `controllers/ProdutoController.js` | 61,90 → 100 (+38,10) | 45,45 → 100 (+54,55) | 83,33 → 100 (+16,67) | 61,90 → 100 (+38,10) |
| `controllers/UsuarioController.js` | 73,43 → 100 (+26,57) | 60,00 → 100 (+40,00) | 100 → 100 (0) | 77,96 → 100 (+22,04) |
| `routers/ProdutosRoutes.js` | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) |
| `routers/UsuarioRoutes.js` | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) |
| `utils/validarProduto.js` | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) |
| `utils/validarUsuario.js` | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) | 100 → 100 (0) |

## Lacunas confirmadas pelo relatório inicial

| Arquivo | Indicação do Jest | Condições identificadas no HTML e na instrumentação |
|---|---|---|
| `server.js` | 38, 48–49 | Resposta da raiz, uso do cliente padrão fora de teste e chamada de inicialização com callback |
| `config/prisma.js` | 5–29 | Seleção de `DATABASE_URL`, criação do cliente sem opção explícita, registros incompletos, remoção sem ID e consultas sem ID ou sem transação correspondente. A linha 29 já contava como executada porque a verificação do ID ocorreu. O retorno antecipado na mesma linha ainda faltava. |
| `controllers/ProdutoController.js` | 18–19, 25–43, 70–71, 83, 91, 97, 112–113, 124, 132, 140–141 | Consulta individual completa, erros do Prisma, retornos antecipados na atualização e na exclusão, descrição omitida na criação e na atualização e uso do cliente padrão sem injeção |
| `controllers/UsuarioController.js` | 19–20, 31, 34–35, 55–56, 67, 82–83, 94, 98–99 | Validação de ID, registros inexistentes, atualização com dados inválidos, erros do Prisma e uso do cliente padrão sem injeção |

A indicação `5–29` em `prisma.js` inclui ramos parciais, mesmo com 100% na métrica de linhas. O relatório final ficou sem linhas, funções, instruções ou ramos pendentes nos oito arquivos medidos.

## Configuração e dados

- Referência inicial medida em `2490bdf777a5c65286f62ec7b774700eac57d3db`, com a tag `coverage-before`. Nova seleção de suítes na branch `test/improve-coverage`, com descoberta restrita aos testes reais de acordo com o `package.json`.
- Windows, Node.js 24.15.0, npm 11.12.1, Jest 30.5.2, Babel/Istanbul (`babel-plugin-istanbul` 8.0.0), Prisma CLI e Prisma Client 6.19.3, Supertest 7.3.1, Express 5.2.1 e MySQL 8.0.46.
- Comando `npm test -- --coverage` nas três execuções da tabela. Jest com ambiente `node`, transformação `babel-jest`, provedor `babel`, execução serial via `--runInBand`, `collectCoverageFrom: []` e relatórios padrão `json`, `text`, `lcov` e `clover`. A seleção padrão passou de quatro para oito suítes. Na versão final, `testPathIgnorePatterns` desativa a descoberta das cópias em `docs/coverage/`. Os oito arquivos de aplicação e os denominadores instrumentados permaneceram iguais.
- `NODE_ENV=test` e `DATABASE_URL_TEST` direcionados a schemas MySQL dedicados às medições, distintos tanto do principal quanto do schema de teste habitual. O schema da medição inicial e o das novas medições finais receberam as mesmas migrations e um registro sintético por tabela. Antes e depois de cada execução, uma consulta pelo Prisma comparou todos os campos dos registros ordenados por ID. As comparações confirmaram a preservação dos dados. Os testes de restauração preexistente de `PUT` e `DELETE` foram exercitados nas duas tabelas. Contadores de `AUTO_INCREMENT` podem avançar durante rollbacks.
