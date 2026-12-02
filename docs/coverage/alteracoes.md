# Alterações no código

O patch compara a tag `coverage-before` à versão final dos testes e do `package.json`. Os controllers de Produto e Usuário, o servidor Express, a configuração Prisma, as rotas e os validadores foram preservados. A evolução foi obtida com testes novos e a inclusão deles no script padrão.

## Seleção de suítes

Antes, o [package.json](antes/package.json) executava quatro suítes.

```json
"test": "jest src/tests/ValidarProduto.test.js src/tests/validarUsuario.test.js src/tests/produtoRollback.test.js src/tests/usuarioRollback.test.js --runInBand"
```

Depois, o [package.json](depois/package.json) passou a executar também as quatro suítes novas. As suítes originais de validação e rollback permanecem na mesma seleção.

```json
"test": "jest src/tests/ValidarProduto.test.js src/tests/validarUsuario.test.js src/tests/produtoRollback.test.js src/tests/usuarioRollback.test.js src/tests/produtoController.test.js src/tests/usuarioController.test.js src/tests/server.test.js src/tests/prisma.test.js --runInBand"
```

Os argumentos do script são padrões de caminho. Com as cópias de código em `docs/coverage/depois/`, o Jest também encontrava quatro arquivos de evidência com os mesmos sufixos. Os imports relativos ao código da aplicação falharam nessas cópias. A configuração abaixo mantém o filtro padrão de `node_modules` e restringe a descoberta das suítes nos arquivos de evidência. A instrumentação da cobertura continua com a configuração padrão.

```json
"jest": {
  "testPathIgnorePatterns": ["/node_modules/", "<rootDir>/docs/coverage/"]
}
```

## Suítes adicionadas

Os quatro arquivos abaixo foram criados nesta evolução. O código completo está na pasta `depois/`, com os mesmos caminhos do repositório. A lista das asserções por cenário está em [testes-aplicados.md](testes-aplicados.md).

| Arquivo | Alteração |
|---|---|
| [produtoController.test.js](depois/src/tests/produtoController.test.js) | Exercita busca, normalização da descrição, rejeição de entradas, ausência de registros, falhas controladas e uso do cliente padrão pelo controller |
| [usuarioController.test.js](depois/src/tests/usuarioController.test.js) | Exercita validação de ID e e-mail, ausência de registros, exceções de cada operação HTTP e uso do cliente padrão pelo controller |
| [server.test.js](depois/src/tests/server.test.js) | Exercita a resposta da raiz e a decisão de inicialização, simulando `app.listen` para verificar a porta 3000 sem abri-la. Valida o uso do cliente padrão com cabeçalho transacional em ambiente de produção simulado. |
| [prisma.test.js](depois/src/tests/prisma.test.js) | Simula o construtor Prisma para verificar a seleção de variáveis de ambiente e exercita o registro em memória das transações |

[Patch completo do código](alteracoes.patch)
