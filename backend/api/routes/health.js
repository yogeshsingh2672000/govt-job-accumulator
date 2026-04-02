export const registerHealthRoutes = (app, healthcheckDatabase) => {
  app.get("/health", async (_request, response) => {
    const database = await healthcheckDatabase();

    response.json({
      status: database.ok ? "ok" : "degraded",
      services: {
        database,
      },
      timestamp: new Date().toISOString(),
    });
  });
};
