import express from "express";
import { getEnv } from "#config";
import {
  closeDatabase,
  healthcheckDatabase,
  jobRepository,
  sourceRepository,
} from "#database";
import { registerHealthRoutes } from "./routes/health.js";
import { registerJobRoutes } from "./routes/jobs.js";
import { registerSourceRoutes } from "./routes/sources.js";

const env = getEnv();
const app = express();

app.use(express.json());
app.use((request, response, next) => {
  response.header("Access-Control-Allow-Origin", env.appOrigin);
  response.header("Access-Control-Allow-Methods", "GET,OPTIONS");
  response.header("Access-Control-Allow-Headers", "Content-Type");

  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }

  next();
});

registerHealthRoutes(app, healthcheckDatabase);
registerJobRoutes(app, jobRepository);
registerSourceRoutes(app, sourceRepository);

app.use((error, _request, response, _next) => {
  console.error("Unhandled API error.", error);
  response.status(500).json({
    message: "Internal server error.",
  });
});

const server = app.listen(env.apiPort, env.apiHost, () => {
  console.log(`API service listening on http://${env.apiHost}:${env.apiPort}`);
});

const shutdown = async () => {
  console.log("Shutting down API service.");
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
