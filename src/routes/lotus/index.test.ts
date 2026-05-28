import { beforeEach, describe, expect, mock, test } from "bun:test";
import { Elysia } from "elysia";

type FindManyArgs = Record<string, unknown>;

const findMany = mock(async (_args: FindManyArgs) => [
  { id: 1, assemblyId: "ASM1" },
]);
mock.module("../../lib/prisma", () => ({
  default: {
    rncLocus: {
      findMany,
    },
  },
}));
const { default: lotusRouter } = await import("./index");
const app = new Elysia().group("/api", (app) => app.use(lotusRouter));

const request = (path: string, role?: string) =>
  app.handle(
    new Request(`http://localhost${path}`, {
      headers: role ? { "x-role": role } : undefined,
    }),
  );

describe("GET /api/locus", () => {
  beforeEach(() => {
    findMany.mockClear();
  });

  test("block sideloading for normal users", async () => {
    const response = await request(
      "/api/locus?sideload=locusMembers",
      "normal",
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      message: "Only admin users can use sideloading",
    });
    expect(findMany).not.toHaveBeenCalled();
  });

  test("allow admin users to sideload members", async () => {
    const response = await request("/api/locus?sideload=locusMembers", "admin");

    expect(response.status).toBe(200);
    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany.mock.calls[0]?.[0]).toMatchObject({
      include: {
        members: true,
      },
    });
  });

  test("filter members by membershipStatus", async () => {
    const response = await request(
      "/api/locus?membershipStatus=member&sideload=locusMembers",
      "admin",
    );

    expect(response.status).toBe(200);
    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany.mock.calls[0]?.[0]).toMatchObject({
      where: {
        members: {
          some: {
            membershipStatus: "member",
          },
        },
      },
      include: {
        members: {
          where: {
            membershipStatus: "member",
          },
        },
      },
    });
  });

  test("limit limited users to the allowed region IDs by default", async () => {
    const response = await request("/api/locus", "limited");

    expect(response.status).toBe(200);
    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany.mock.calls[0]?.[0]).toMatchObject({
      where: {
        members: {
          some: {
            regionId: {
              in: [86118093, 86696489, 88186467],
            },
          },
        },
      },
    });
  });

  test("return empty list for limited requesting wrong regions", async () => {
    const response = await request("/api/locus?regionId=1", "limited");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });
});
