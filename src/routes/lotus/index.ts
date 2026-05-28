import { Elysia, t } from "elysia";

const lotusRouter = new Elysia({ prefix: "/lotus" }).get(
  "/",
  async ({ query }) => {
    const { id, assemblyId, regionId, membershipStatus } = query;
    
  },
  {
    query: t.Object({
      id: t.Optional(t.Array(t.Integer())),
      assemblyId: t.Optional(t.Integer()),
      regionId: t.Optional(t.Array(t.Integer())),
      membershipStatus: t.Optional(t.String()),
    }),
  },
);

export default lotusRouter;
