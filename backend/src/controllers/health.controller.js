export const getHealth = (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "LifeGamify API",
    timestamp: new Date().toISOString(),
  });
};
