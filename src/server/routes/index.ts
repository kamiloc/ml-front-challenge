import { z } from 'zod';
import { Router } from 'express';

import { submitPayloadSchema } from '@shared/validations/form.schema.js';
import { meliApiController } from '@server/controllers/meli-api.controller.js';
import { validateQuery, validateBody } from '@server/middleware/validateRequest.js';
import { verificationController } from '@server/controllers/verification.controller.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

const meliRouter = Router();

const tokenQuerySchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

meliRouter.get(
  '/meli-users',
  validateQuery(tokenQuerySchema),
  meliApiController.getInitialData
);

meliRouter.get(
  '/meli-countries',
  meliApiController.getCountries
);

const verificationRouter = Router();

verificationRouter.post(
  '/submit',
  validateBody(submitPayloadSchema),
  verificationController.submitVerification
);

verificationRouter.get(
  '/validate-token',
  validateQuery(tokenQuerySchema),
  verificationController.validateToken
);

router.use(meliRouter);
router.use('/verification', verificationRouter);

export { router };
