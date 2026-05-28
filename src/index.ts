import { Elysia } from "elysia";
import lotusRouter from "./routes/lotus";

const app = new Elysia();

app
  .group("/api", (app) => app.use(lotusRouter))
  .get("/", () => "Hello Elysia")
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
