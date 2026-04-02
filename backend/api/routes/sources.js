export const registerSourceRoutes = (app, sourceRepository) => {
  app.get("/api/v1/sources", async (_request, response) => {
    const sources = await sourceRepository.listSources();
    response.json({ data: sources });
  });
};
