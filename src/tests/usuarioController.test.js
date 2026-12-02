const request = require("supertest");

jest.mock("dotenv", () => ({ config: jest.fn() }));
jest.mock("../config/prisma", () => ({
  usuario: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const app = require("../server");
const { usuario } = require("../config/prisma");
const controller = require("../controllers/UsuarioController");

const dados = { nome: "Ana", telefone: "11912345678", email: "ana@example.test", senha: "exemplo123" };
const registro = { id: 7, ...dados };

beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.restoreAllMocks());

test.each([
  ["get", "invalido"],
  ["get", "-1"],
  ["get", "1.5"],
  ["put", "0"],
  ["delete", "-1"],
])("%s /user/%s rejeita ID inválido antes da consulta", async (metodo, id) => {
  await request(app)[metodo](`/user/${id}`).send(dados)
    .expect(400, { error: "ID inválido" });

  expect(usuario.findUnique).not.toHaveBeenCalled();
  expect(usuario.update).not.toHaveBeenCalled();
  expect(usuario.delete).not.toHaveBeenCalled();
});

test.each(["get", "put", "delete"])(
  "%s /user/:id retorna 404 para usuário inexistente",
  async (metodo) => {
    usuario.findUnique.mockResolvedValueOnce(null);

    await request(app)[metodo]("/user/7").send(dados)
      .expect(404, { error: "Usuário não encontrado" });

    expect(usuario.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
    expect(usuario.update).not.toHaveBeenCalled();
    expect(usuario.delete).not.toHaveBeenCalled();
  }
);

test("PUT /user/:id rejeita e-mail inválido sem atualizar o registro", async () => {
  usuario.findUnique.mockResolvedValueOnce(registro);

  await request(app).put("/user/7").send({ ...dados, email: "invalido" })
    .expect(400, { error: "O campo 'email' deve ser um endereço de e-mail válido." });

  expect(usuario.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
  expect(usuario.update).not.toHaveBeenCalled();
});

test.each([
  ["get", "/user", "findMany", "Erro ao listar usuários"],
  ["get", "/user/7", "findUnique", "Erro ao buscar usuário por ID"],
  ["post", "/user", "create", "Erro ao criar usuário"],
  ["put", "/user/7", "update", "Erro ao atualizar usuário"],
  ["delete", "/user/7", "delete", "Erro ao deletar usuário"],
])("%s %s retorna 500 quando Prisma.%s falha", async (metodo, rota, operacao, mensagem) => {
  const falha = new Error("Falha simulada no banco");
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  usuario.findUnique.mockResolvedValue(registro);
  usuario[operacao].mockRejectedValueOnce(falha);

  await request(app)[metodo](rota).send(dados).expect(500, { error: mensagem });

  expect(usuario[operacao]).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith(`${mensagem}:`, falha);
});

test("listarTodos usa o cliente padrão quando não há Prisma injetado na requisição", async () => {
  usuario.findMany.mockResolvedValueOnce([registro]);
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

  await controller.listarTodos({}, res);

  expect(usuario.findMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith([registro]);
});
