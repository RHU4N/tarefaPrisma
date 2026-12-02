# Testes aplicados

As tabelas listam os 39 casos novos, com os nomes expandidos das tabelas `test.each`. Todos passaram na [medição final](cobertura-final.txt) e na [repetição](cobertura-estabilidade.txt). Em cada linha, o resultado obtido corresponde ao esperado e todas as asserções passaram.

Os testes de integração HTTP exercitam Express, a rota e o controller via Supertest, com as operações Prisma simuladas. Os testes unitários chamam diretamente o controller ou o módulo de configuração. As duas suítes originais de rollback continuam usando transações MySQL reais.

## Produto

Arquivo [produtoController.test.js](depois/src/tests/produtoController.test.js). O trecho de aplicação indicado é de [ProdutoController.js](../../src/controllers/ProdutoController.js).

| Nome do teste | Objetivo | Código relevante e resultado esperado | Trecho | Tipo |
|---|---|---|---|---|
| GET /produtos/:id retorna o registro correspondente ao ID numérico | Buscar um produto e conferir a conversão do parâmetro | `expect(200, registro)` e `findUnique({ where: { id: 7 } })` chamado uma vez | `buscarPorId` | Integração HTTP |
| get /produtos/:id rejeita ID não numérico antes da consulta | Rejeitar o parâmetro inválido na leitura | `expect(400, { erro: "ID inválido" })` e nenhuma consulta ou mutação | `buscarPorId`, guarda do ID | Integração HTTP |
| put /produtos/:id rejeita ID não numérico antes da consulta | Impedir atualização com ID inválido | HTTP 400 com `ID inválido`; `findUnique`, `update` e `delete` sem chamadas | `atualizar`, guarda do ID | Integração HTTP |
| delete /produtos/:id rejeita ID não numérico antes da consulta | Impedir exclusão com ID inválido | HTTP 400 com `ID inválido`; `findUnique`, `update` e `delete` sem chamadas | `deletar`, guarda do ID | Integração HTTP |
| get /produtos/:id retorna 404 para produto inexistente | Diferenciar ID válido de registro inexistente na leitura | `findUnique` devolve `null`; HTTP 404 com `Produto não encontrado` | `buscarPorId`, ausência do produto | Integração HTTP |
| put /produtos/:id retorna 404 para produto inexistente | Evitar atualização que não encontra o registro | HTTP 404 com `Produto não encontrado`; `update` sem chamadas | `atualizar`, ausência do produto | Integração HTTP |
| delete /produtos/:id retorna 404 para produto inexistente | Evitar exclusão que não encontra o registro | HTTP 404 com `Produto não encontrado`; `delete` sem chamadas | `deletar`, ausência do produto | Integração HTTP |
| PUT /produtos/:id rejeita preço inválido sem atualizar o registro | Aplicar a regra de preço na atualização de um produto existente | `send({ ...dados, preco: 0 })`; HTTP 400 e `update` sem chamadas | `atualizar`, `validarProduto` | Integração HTTP |
| POST /produtos grava descrição nula quando omitida e normaliza os dados | Conferir os campos realmente enviados ao Prisma | HTTP 201 com o registro; `create` recebe `descricao: null`, nome sem espaços e valores numéricos | `criar`, montagem de `data` | Integração HTTP |
| PUT /produtos/:id substitui a descrição anterior por nulo quando omitida | Registrar o comportamento do contrato de atualização | HTTP 200 com o registro; `update` recebe `where: { id: 7 }` e `descricao: null` | `atualizar`, montagem de `data` | Integração HTTP |
| get /produtos retorna 500 quando Prisma.findMany falha | Tratar falha de listagem | `mockRejectedValueOnce(falha)`; HTTP 500 com `Erro ao buscar produtos`; falha registrada no console | `listar`, `catch` | Integração HTTP |
| get /produtos/7 retorna 500 quando Prisma.findUnique falha | Tratar falha da consulta individual | Rejeição de `findUnique`; HTTP 500 com `Erro ao buscar produto`; falha registrada | `buscarPorId`, `catch` | Integração HTTP |
| post /produtos retorna 500 quando Prisma.create falha | Tratar falha de criação após validação | Rejeição de `create`; HTTP 500 com `Erro ao criar produto`; falha registrada | `criar`, `catch` | Integração HTTP |
| put /produtos/7 retorna 500 quando Prisma.update falha | Tratar falha na escrita após encontrar o produto | Rejeição de `update`; HTTP 500 com `Erro ao atualizar produto`; falha registrada | `atualizar`, `catch` | Integração HTTP |
| delete /produtos/7 retorna 500 quando Prisma.delete falha | Tratar falha de exclusão após encontrar o produto | Rejeição de `delete`; HTTP 500 com `Erro ao deletar produto`; falha registrada | `deletar`, `catch` | Integração HTTP |
| listar usa o cliente padrão quando não há Prisma injetado na requisição | Verificar o cliente padrão em uma chamada direta | `controller.listar({}, res)` chama `findMany` por ID crescente, gera status 200 e envia `[registro]` | `getPrisma` e `listar` | Unitário |

Listagem transacional e criação com descrição presente ou com dados inválidos já são exercitadas em `produtoRollback.test.js`.

## Usuário

Arquivo [usuarioController.test.js](depois/src/tests/usuarioController.test.js). O trecho de aplicação indicado é de [UsuarioController.js](../../src/controllers/UsuarioController.js).

| Nome do teste | Objetivo | Código relevante e resultado esperado | Trecho | Tipo |
|---|---|---|---|---|
| get /user/invalido rejeita ID inválido antes da consulta | Rejeitar identificador textual na leitura | `expect(400, { error: "ID inválido" })`; nenhuma consulta ou mutação | `buscarPorId` e `idValido` | Integração HTTP |
| get /user/-1 rejeita ID inválido antes da consulta | Rejeitar inteiro negativo na leitura | HTTP 400 com `ID inválido`; nenhuma consulta ou mutação | `buscarPorId` e `idValido` | Integração HTTP |
| get /user/1.5 rejeita ID inválido antes da consulta | Rejeitar valor não inteiro | HTTP 400 com `ID inválido`; nenhuma consulta ou mutação | `buscarPorId` e `idValido` | Integração HTTP |
| put /user/0 rejeita ID inválido antes da consulta | Impedir atualização com ID zero | HTTP 400 com `ID inválido`; nenhuma consulta ou mutação | `atualizar` e `idValido` | Integração HTTP |
| delete /user/-1 rejeita ID inválido antes da consulta | Impedir exclusão com ID negativo | HTTP 400 com `ID inválido`; nenhuma consulta ou mutação | `deletar` e `idValido` | Integração HTTP |
| get /user/:id retorna 404 para usuário inexistente | Diferenciar ID válido de registro inexistente na leitura | `findUnique` devolve `null`; HTTP 404 com `Usuário não encontrado` | `buscarPorId`, ausência do usuário | Integração HTTP |
| put /user/:id retorna 404 para usuário inexistente | Evitar atualização que não encontra o usuário | HTTP 404 com `Usuário não encontrado`; `update` sem chamadas | `atualizar`, ausência do usuário | Integração HTTP |
| delete /user/:id retorna 404 para usuário inexistente | Evitar exclusão que não encontra o usuário | HTTP 404 com `Usuário não encontrado`; `delete` sem chamadas | `deletar`, ausência do usuário | Integração HTTP |
| PUT /user/:id rejeita e-mail inválido sem atualizar o registro | Validar os dados antes da escrita de um usuário existente | `send({ ...dados, email: "invalido" })`; HTTP 400 com mensagem de e-mail inválido e `update` sem chamadas | `atualizar`, `validarUsuario` | Integração HTTP |
| get /user retorna 500 quando Prisma.findMany falha | Tratar falha de listagem | `mockRejectedValueOnce(falha)`; HTTP 500 com `Erro ao listar usuários`; falha registrada | `listarTodos`, `catch` | Integração HTTP |
| get /user/7 retorna 500 quando Prisma.findUnique falha | Tratar falha da consulta individual | Rejeição de `findUnique`; HTTP 500 com `Erro ao buscar usuário por ID`; falha registrada | `buscarPorId`, `catch` | Integração HTTP |
| post /user retorna 500 quando Prisma.create falha | Tratar falha de criação após validação | Rejeição de `create`; HTTP 500 com `Erro ao criar usuário`; falha registrada | `criar`, `catch` | Integração HTTP |
| put /user/7 retorna 500 quando Prisma.update falha | Tratar falha de atualização de um usuário existente | Rejeição de `update`; HTTP 500 com `Erro ao atualizar usuário`; falha registrada | `atualizar`, `catch` | Integração HTTP |
| delete /user/7 retorna 500 quando Prisma.delete falha | Tratar falha de exclusão de um usuário existente | Rejeição de `delete`; HTTP 500 com `Erro ao deletar usuário`; falha registrada | `deletar`, `catch` | Integração HTTP |
| listarTodos usa o cliente padrão quando não há Prisma injetado na requisição | Verificar o cliente padrão em uma chamada direta | `controller.listarTodos({}, res)` chama `findMany` por ID crescente, gera status 200 e envia `[registro]` | `getPrisma` e `listarTodos` | Unitário |

Listagem, busca de usuário existente e rejeição de dados inválidos no cadastro já são exercitadas em `usuarioRollback.test.js`.

## Servidor Express

Arquivo [server.test.js](depois/src/tests/server.test.js). Os trechos indicados são de [server.js](../../src/server.js).

| Nome do teste | Objetivo | Código relevante e resultado esperado | Trecho | Tipo |
|---|---|---|---|---|
| GET / retorna a mensagem da API e o módulo não inicia listener em teste | Validar a raiz e a importação em ambiente de teste | `expect(200, "API de produtos funcionando")`; `listen` e `obterTransacao` sem chamadas | `app.get("/")`, middleware e guarda de inicialização | Integração HTTP |
| fora de teste inicia na porta 3000 e desconsidera o cabeçalho transacional | Verificar inicialização e uso do cliente padrão em produção simulada | O dublê de `listen` recebe 3000 e executa o callback; o console recebe a mensagem de inicialização; `GET /produtos` devolve a lista padrão com HTTP 200 e `obterTransacao` sem chamadas | Middleware de injeção e `app.listen` | Integração HTTP |

Injeção com ID ativo, rejeição com ID inexistente ou expirado, requisições sem cabeçalho e isolamento entre IDs já são exercitados nas suítes originais de rollback. O dublê de `app.listen` evita a abertura da porta 3000.

## Configuração e transações Prisma

Arquivo [prisma.test.js](depois/src/tests/prisma.test.js). Os trechos indicados são de [prisma.js](../../src/config/prisma.js).

| Nome do teste | Objetivo | Código relevante e resultado esperado | Trecho | Tipo |
|---|---|---|---|---|
| usa DATABASE_URL_TEST em teste quando ambas existem | Verificar a prioridade da URL de teste | O dublê de `PrismaClient` é chamado uma vez com `datasources.db.url` igual a `urlTeste` e a instância é exportada | Escolha de URL e criação do cliente | Unitário |
| usa DATABASE_URL fora de teste mesmo quando há URL de teste | Verificar a URL usada em produção simulada | `NODE_ENV=production`; o construtor recebe `urlPrincipal` | Escolha de URL e criação do cliente | Unitário |
| usa DATABASE_URL em teste quando falta URL de teste | Registrar o comportamento atual do módulo com configuração incompleta | Sem URL de teste, o construtor simulado recebe `urlPrincipal` | Escolha de URL e criação do cliente | Unitário |
| constrói PrismaClient sem sobrescrever datasource quando faltam ambas as URLs | Verificar a opção padrão do construtor | `expect(PrismaClient).toHaveBeenCalledWith(undefined)` | Construção do cliente | Unitário |
| registra clientes independentes e remove apenas o identificador indicado | Confirmar a associação e remoção seletiva | As consultas devolvem o próprio objeto; remover a primeira torna a consulta `null`; remover ID desconhecido mantém a segunda | `registrarTransacao`, `removerTransacao`, `obterTransacao` | Unitário |
| ignora registros incompletos e trata identificadores ausentes ou desconhecidos | Proteger registro válido contra entradas incompletas | As consultas para IDs ausentes, vazios ou desconhecidos retornam `null`; a transação ativa conserva a referência original | Guardas das três funções de transação | Unitário |
