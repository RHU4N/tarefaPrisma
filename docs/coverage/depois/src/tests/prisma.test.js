jest.mock("@prisma/client", () => ({ PrismaClient: jest.fn() }));

const { PrismaClient } = require("@prisma/client");
const urlPrincipal = "mysql://principal.invalid/base";
const urlTeste = "mysql://teste.invalid/base_teste";

beforeEach(() => {
  PrismaClient.mockClear();
  jest.replaceProperty(process, "env", { ...process.env, NODE_ENV: "test" });
  delete process.env.DATABASE_URL;
  delete process.env.DATABASE_URL_TEST;
});

afterEach(() => jest.restoreAllMocks());

function carregarPrisma() {
  let prisma;
  jest.isolateModules(() => {
    prisma = require("../config/prisma");
  });
  return prisma;
}

test.each([
  ["usa DATABASE_URL_TEST em teste quando ambas existem", "test", urlPrincipal, urlTeste, urlTeste],
  ["usa DATABASE_URL fora de teste mesmo quando há URL de teste", "production", urlPrincipal, urlTeste, urlPrincipal],
  ["usa DATABASE_URL em teste quando falta URL de teste", "test", urlPrincipal, undefined, urlPrincipal],
])("%s", (_cenario, ambiente, principal, teste, esperada) => {
  process.env.NODE_ENV = ambiente;
  process.env.DATABASE_URL = principal;
  if (teste !== undefined) process.env.DATABASE_URL_TEST = teste;

  const prisma = carregarPrisma();

  expect(PrismaClient).toHaveBeenCalledTimes(1);
  expect(PrismaClient).toHaveBeenCalledWith({ datasources: { db: { url: esperada } } });
  expect(prisma).toBe(PrismaClient.mock.instances[0]);
});

test("constrói PrismaClient sem sobrescrever datasource quando faltam ambas as URLs", () => {
  carregarPrisma();

  expect(PrismaClient).toHaveBeenCalledTimes(1);
  expect(PrismaClient).toHaveBeenCalledWith(undefined);
});

test("registra clientes independentes e remove apenas o identificador indicado", () => {
  const { registrarTransacao, removerTransacao, obterTransacao } = carregarPrisma();
  const primeira = { produto: {} };
  const segunda = { usuario: {} };

  registrarTransacao("primeira", primeira);
  registrarTransacao("segunda", segunda);
  expect(obterTransacao("primeira")).toBe(primeira);
  expect(obterTransacao("segunda")).toBe(segunda);

  removerTransacao("primeira");
  removerTransacao("inexistente");
  expect(obterTransacao("primeira")).toBeNull();
  expect(obterTransacao("segunda")).toBe(segunda);
});

test("ignora registros incompletos e trata identificadores ausentes ou desconhecidos", () => {
  const { registrarTransacao, removerTransacao, obterTransacao } = carregarPrisma();
  const ativa = { produto: {} };

  registrarTransacao("ativa", ativa);
  registrarTransacao("ativa", null);
  registrarTransacao("sem-cliente");
  registrarTransacao(undefined, ativa);
  removerTransacao();

  expect(obterTransacao("ativa")).toBe(ativa);
  expect(obterTransacao("sem-cliente")).toBeNull();
  expect(obterTransacao("desconhecida")).toBeNull();
  expect(obterTransacao()).toBeNull();
  expect(obterTransacao("")).toBeNull();
});
