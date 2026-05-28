import { Elysia, t } from "elysia";
import prisma from "../../lib/prisma";

const lotusRouter = new Elysia({ prefix: "/locus" }).get(
  "/",
  async ({ query }) => {
    const {
      id,
      assemblyId,
      regionId,
      membershipStatus,
      sideload,
      page = 1,
      rows = 1000,
      sortBy,
      sortOrder,
    } = query;
    // const dbFilters = {
    //   id,
    //   assemblyId,
    //   regionId,
    //   membershipStatus,
    // };

    const locusInfo = await prisma.rncLocus.findMany({
      where: {
        id: id ? { in: id } : undefined,
        assemblyId: assemblyId ?? undefined,
        regionId: regionId ? { in: regionId } : undefined,
        membershipStatus: membershipStatus ?? undefined,
      },
      skip: (page - 1) * rows,
      take: rows,
      orderBy: sortBy
        ? {
            [sortBy]: sortOrder ?? "asc",
          }
        : undefined,

      include: {
        members: sideload === "locusMembers",
      },
    });

    return locusInfo;
  },
  {
    query: t.Object({
      id: t.Optional(t.Array(t.Integer())),
      assemblyId: t.Optional(t.String()),
      regionId: t.Optional(t.Array(t.Integer())),
      membershipStatus: t.Optional(t.String()),

      sideload: t.Optional(t.Union([t.Literal("locusMembers")])),

      page: t.Optional(t.Number({ default: 1 })),

      rows: t.Optional(t.Number({ default: 1000 })),

      sortBy: t.Optional(t.Union([t.Literal("createdAt"), t.Literal("name")])),

      sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
    }),
    detail: {
      tags: ["Locus"],
      summary: "List RNAcentral loci",
      description:
        "Returns RNAcentral locus records, optionally including locus members.",
    },
  },
);

export default lotusRouter;
