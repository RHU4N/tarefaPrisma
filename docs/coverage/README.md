# Evolução da cobertura de testes

Atividade da disciplina de Qualidade e Teste de Software da Fatec. As evidências registram a cobertura do Jest antes e depois da adição de 39 testes ao projeto Prisma.

| Evidência | Conteúdo |
|---|---|
| [Comparativo](comparativo.md) | Cobertura geral e por arquivo, configuração, tempos e verificação do rollback |
| [Log inicial](cobertura-inicial.txt) | Saída original do Jest com 4 suítes e 40 testes aprovados |
| [Log final](cobertura-final.txt) | Saída original do Jest com 8 suítes e 79 testes aprovados |
| [Log da repetição](cobertura-estabilidade.txt) | Segunda execução final com os mesmos resultados de cobertura |
| [Resumo inicial](coverage-summary-before.json) e [resumo final](coverage-summary-after.json) | Contagens e percentuais do Istanbul, com os caminhos relativos à raiz do repositório |
| [Testes aplicados](testes-aplicados.md) | Objetivo, asserções, trecho exercitado e resultado dos 39 testes novos |
| [Alterações](alteracoes.md), [patch](alteracoes.patch), [antes](antes/) e [depois](depois/) | Código e justificativa das alterações |

A tag `coverage-before` identifica o commit consolidado `2490bdf777a5c65286f62ec7b774700eac57d3db`. As medições finais foram repetidas na branch `test/improve-coverage` com as cópias de código em `docs/coverage/` e com a configuração de descoberta do Jest corrigida. Durante as medições, havia duas edições locais em suítes existentes, limitadas a uma linha em branco e um comentário. Elas foram preservadas na cópia local e ficaram fora da comparação de código.

## Como reproduzir e capturar o terminal

Com as dependências do projeto instaladas, configure `DATABASE_URL_TEST` para um schema MySQL exclusivo de testes, distinto do principal e com as duas tabelas criadas pelas migrations. Para exercitar os casos de restauração de dados preexistentes, use um registro sintético em cada tabela.

Execute na raiz do repositório, primeiro em um checkout da tag `coverage-before` e depois em `test/improve-coverage`.

```bash
npm test -- --coverage
```

Capture o terminal após cada execução. O relatório HTML gerado pelo Jest pode ser consultado em `coverage/lcov-report/index.html`. Os arquivos de texto deste diretório são as saídas originais das execuções.

As suítes legadas selecionadas por `test:clean` e `test:all` contêm chamadas a `deleteMany()`; a reprodução utiliza exclusivamente a seleção padrão de `npm test`.
