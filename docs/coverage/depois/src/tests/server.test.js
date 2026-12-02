const request = require("supertest");

jest.mock("dotenv", () => ({ config: jest.fn() }));
jest.mock("../config/prisma", () => ({
  obterTransacao: jest.fn(),
  produto: { findMany: jest.fn() },
}));

const prisma = require("../config/prisma");

beforeEach(() => {
  jest.resetAllMocks();
  jest.replaceProperty(process, "env", { ...process.env });
});

afterEach(() => jest.restoreAllMocks());

function carregarServidor() {
  let app;
  let listen;
  jest.isolateModules(() => {
    const express = require("express");
    listen = jest.spyOn(express.application, "listen").mockImplementation((_porta, pronto) => {
      pronto();
    });
    app = require("../server");
  });
  return { app, listen };
}

test("GET / retorna a mensagem da API e o módulo não inicia listener em teste", async () => {
  process.env.NODE_ENV = "test";
  const { app, listen } = carregarServidor();

  await request(app).get("/").expect(200, "API de produtos funcionando");

  expect(listen).not.toHaveBeenCalled();
  expect(prisma.obterTransacao).not.toHaveBeenCalled();
});

test("fora de teste inicia na porta 3000 e desconsidera o cabeçalho transacional", async () => {
  process.env.NODE_ENV = "production";
  const log = jest.spyOn(console, "log").mockImplementation(() => {});
  const { app, listen } = carregarServidor();
  const produtos = [{ id: 1, nome: "Produto padrão" }];
  prisma.produto.findMany.mockResolvedValueOnce(produtos);

  expect(listen).toHaveBeenCalledTimes(1);
  expect(listen).toHaveBeenCalledWith(3000, expect.any(Function));
  expect(log).toHaveBeenCalledWith("Servidor rodando na porta 3000");
  await request(app).get("/produtos").set("x-transaction-id", "ignorado")
    .expect(200, produtos);
  expect(prisma.obterTransacao).not.toHaveBeenCalled();
  expect(prisma.produto.findMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
});
