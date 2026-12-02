const request = require("supertest");

jest.mock("dotenv", () => ({ config: jest.fn() }));
jest.mock("../config/prisma", () => ({
  produto: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const app = require("../server");
const { produto } = require("../config/prisma");
const controller = require("../controllers/ProdutoController");

const dados = { nome: " Mouse ", preco: "25.5", quantidade: "2" };
const registro = { id: 7, nome: "Mouse", preco: 25.5, quantidade: 2, descricao: null };

beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.restoreAllMocks());

test("GET /produtos/:id retorna o registro correspondente ao ID numérico", async () => {
  produto.findUnique.mockResolvedValueOnce(registro);

  await request(app).get("/produtos/7").expect(200, registro);

  expect(produto.findUnique).toHaveBeenCalledTimes(1);
  expect(produto.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
});

test.each(["get", "put", "delete"])(
  "%s /produtos/:id rejeita ID não numérico antes da consulta",
  async (metodo) => {
    await request(app)[metodo]("/produtos/invalido").send(dados)
      .expect(400, { erro: "ID inválido" });

    expect(produto.findUnique).not.toHaveBeenCalled();
    expect(produto.update).not.toHaveBeenCalled();
    expect(produto.delete).not.toHaveBeenCalled();
  }
);

test.each(["get", "put", "delete"])(
  "%s /produtos/:id retorna 404 para produto inexistente",
  async (metodo) => {
    produto.findUnique.mockResolvedValueOnce(null);

    await request(app)[metodo]("/produtos/7").send(dados)
      .expect(404, { erro: "Produto não encontrado" });

    expect(produto.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
    expect(produto.update).not.toHaveBeenCalled();
    expect(produto.delete).not.toHaveBeenCalled();
  }
);

test("PUT /produtos/:id rejeita preço inválido sem atualizar o registro", async () => {
  produto.findUnique.mockResolvedValueOnce(registro);

  await request(app).put("/produtos/7").send({ ...dados, preco: 0 })
    .expect(400, { erro: "Preço deve ser maior que zero" });

  expect(produto.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
  expect(produto.update).not.toHaveBeenCalled();
});

test("POST /produtos grava descrição nula quando omitida e normaliza os dados", async () => {
  produto.create.mockResolvedValueOnce(registro);

  await request(app).post("/produtos").send(dados).expect(201, registro);

  expect(produto.create).toHaveBeenCalledWith({
    data: { nome: "Mouse", preco: 25.5, quantidade: 2, descricao: null },
  });
});

test("PUT /produtos/:id substitui a descrição anterior por nulo quando omitida", async () => {
  produto.findUnique.mockResolvedValueOnce({ ...registro, descricao: "Descrição anterior" });
  produto.update.mockResolvedValueOnce(registro);

  await request(app).put("/produtos/7").send(dados).expect(200, registro);

  expect(produto.update).toHaveBeenCalledWith({
    where: { id: 7 },
    data: { nome: "Mouse", preco: 25.5, quantidade: 2, descricao: null },
  });
});

test.each([
  ["get", "/produtos", "findMany", "Erro ao buscar produtos"],
  ["get", "/produtos/7", "findUnique", "Erro ao buscar produto"],
  ["post", "/produtos", "create", "Erro ao criar produto"],
  ["put", "/produtos/7", "update", "Erro ao atualizar produto"],
  ["delete", "/produtos/7", "delete", "Erro ao deletar produto"],
])("%s %s retorna 500 quando Prisma.%s falha", async (metodo, rota, operacao, mensagem) => {
  const falha = new Error("Falha simulada no banco");
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  produto.findUnique.mockResolvedValue(registro);
  produto[operacao].mockRejectedValueOnce(falha);

  await request(app)[metodo](rota).send(dados).expect(500, { erro: mensagem });

  expect(produto[operacao]).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith(falha);
});

test("listar usa o cliente padrão quando não há Prisma injetado na requisição", async () => {
  produto.findMany.mockResolvedValueOnce([registro]);
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

  await controller.listar({}, res);

  expect(produto.findMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith([registro]);
});
