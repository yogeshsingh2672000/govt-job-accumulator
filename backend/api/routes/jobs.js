const parsePositiveNumber = (value, fallback) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const registerJobRoutes = (app, jobRepository) => {
  app.get("/api/v1/jobs", async (request, response) => {
    const page = parsePositiveNumber(request.query.page, 1);
    const limit = Math.min(parsePositiveNumber(request.query.limit, 20), 100);

    const result = await jobRepository.listJobs({
      page,
      limit,
      search: request.query.search,
      sourceCode: request.query.source,
    });

    response.json(result);
  });

  app.get("/api/v1/jobs/:id", async (request, response) => {
    const jobId = Number.parseInt(request.params.id, 10);

    if (!Number.isFinite(jobId)) {
      response.status(400).json({ message: "Invalid job id." });
      return;
    }

    const job = await jobRepository.getJobById(jobId);

    if (!job) {
      response.status(404).json({ message: "Job not found." });
      return;
    }

    response.json({ data: job });
  });
};
