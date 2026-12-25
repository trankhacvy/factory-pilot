import { createServer } from "./server.ts";

const DEFAULT_PORT = 4400;

await createServer().listen({ port: Number(process.env.PORT ?? DEFAULT_PORT) });
