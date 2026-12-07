import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import { getPool } from "../../db/pool";
import { notImplemented, unauthorized } from "../../errors";
import { requireAuth } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";
import { aiRateLimit } from "../../middleware/rateLimit";
import { listPathsHandler, pathDashboardHandler } from "../dashboard/dashboard.routes";
import { generatePathSchema, type GeneratePathBody } from "./path.schema";
import { generatePath } from "./path.service";

export const pathRouter = Router();

pathRouter.use(requireAuth);

/** POST /path/generate: build or rebuild the learner's path (FR-B05 to FR-B10). No AI call. */
function generatePathHandler(req: Request, res: Response, next: NextFunction): void {
  if (!req.claims?.sub) {
    next(unauthorized());
    return;
  }
  const body = res.locals.body as GeneratePathBody;
  generatePath(getPool(), req.claims.sub, body.roleId ?? null)
    .then((result) => res.status(200).json(result))
    .catch(next);
}

pathRouter.post("/generate", validateBody(generatePathSchema), generatePathHandler);
pathRouter.get("/", listPathsHandler);
pathRouter.get("/:pathId", pathDashboardHandler);

pathRouter.get("/:pathId/items/:itemId/outline", aiRateLimit, (_req, _res, next) => {
  next(notImplemented("Get or generate topic outline"));
});
pathRouter.get("/:pathId/lessons/:lessonId", aiRateLimit, (_req, _res, next) => {
  next(notImplemented("Get or generate lesson"));
});
pathRouter.get("/:pathId/lessons/:lessonId/check", aiRateLimit, (_req, _res, next) => {
  next(notImplemented("Generate lesson check"));
});
pathRouter.post("/:pathId/lessons/:lessonId/check", (_req, _res, next) => {
  next(notImplemented("Score lesson check"));
});
