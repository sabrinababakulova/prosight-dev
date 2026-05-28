import { Elysia, t } from "elysia";
import prisma from "../../lib/prisma";

type Role = "admin" | "normal" | "limited";

const limitedRegionIds = [86118093, 86696489, 88186467];

const lotusRouter = new Elysia({ prefix: "/locus" })
  .derive(({ headers }) => ({
    role: (headers["x-role"] ?? "normal") as Role,
  }))
  .get(
    "/",
    async ({
      query: {
        id,
        assemblyId,
        regionId,
        membershipStatus,
        sideload,
        page = 1,
        rows = 1000,
        sortBy,
        sortOrder,
      },
      role,
    }) => {
      const effectiveRegionId =
        role === "limited"
          ? (regionId ?? limitedRegionIds).filter((id) =>
              limitedRegionIds.includes(id),
            )
          : regionId;

      if (role === "limited" && effectiveRegionId?.length === 0) return [];

      const shouldFilterMembers = Boolean(
        effectiveRegionId || membershipStatus,
      );
      const memberWhere = {
        regionId: effectiveRegionId ? { in: effectiveRegionId } : undefined,
        membershipStatus: membershipStatus ?? undefined,
      };
      const includeMembers = role === "admin" && sideload === "locusMembers";

      const locusInfo = await prisma.rncLocus.findMany({
        where: {
          id: id ? { in: id } : undefined,
          assemblyId: assemblyId ?? undefined,
          members: shouldFilterMembers
            ? {
                some: memberWhere,
              }
            : undefined,
        },
        skip: (page - 1) * rows,
        take: rows,
        orderBy: sortBy
          ? {
              [sortBy]: sortOrder ?? "asc",
            }
          : undefined,

        include: includeMembers
          ? {
              members: shouldFilterMembers
                ? {
                    where: memberWhere,
                  }
                : true,
            }
          : undefined,
      });

      return locusInfo;
    },
    {
      beforeHandle({ query, role, status }) {
        if (role !== "admin" && query.sideload) {
          return status(403, {
            message: "Only admin users can use sideloading",
          });
        }
      },
      query: t.Object({
        id: t.Optional(t.Array(t.Integer())),
        assemblyId: t.Optional(t.String()),
        regionId: t.Optional(t.Array(t.Integer())),
        membershipStatus: t.Optional(t.String()),

        sideload: t.Optional(t.Union([t.Literal("locusMembers")])),

        page: t.Optional(t.Number({ default: 1 })),

        rows: t.Optional(t.Number({ default: 1000 })),

        sortBy: t.Optional(
          t.Union([t.Literal("createdAt"), t.Literal("name")]),
        ),

        sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
      }),
    },
  );

export default lotusRouter;
