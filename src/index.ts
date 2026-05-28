import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";
import lotusRouter from "./routes/lotus";

Object.defineProperty(BigInt.prototype, "toJSON", {
  value() {
    return this.toString();
  },
});

const app = new Elysia();
const port = Number(process.env.PORT ?? 3000);

app
  .use(
    openapi({
      documentation: {
        info: {
          title: "Prosight Docs for RNAcentral",
          version: "1.0.0",
          description: "API for checking endpoitns",
        },
      },
    }),
  )
  .group("/api", (app) => app.use(lotusRouter))
  .get("/", () => "Hello Elysia")
  .listen(port);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
