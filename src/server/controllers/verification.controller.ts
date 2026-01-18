import type { Request, Response } from 'express';

import type { ApiResponse } from '@shared/types/api.types.js';
import type { SubmitPayload, SubmitResult } from '@shared/types/form.types.js';

import { userService } from '@server/services/user.service.js';
import { countryService } from '@server/services/country.service.js';
import { captchaService } from '@server/services/captcha.service.js';
import { asyncHandler, AppError } from '@server/middleware/errorHandler.js';

export class VerificationController {
  submitVerification = asyncHandler(async (req: Request, res: Response) => {
    const payload: SubmitPayload = req.body;
    const clientIp = req.ip || req.socket.remoteAddress;

    const tokenValidation = await userService.validateToken(payload.token);

    if (!tokenValidation.valid || !tokenValidation.userId) {
      throw AppError.unauthorized('Invalid or expired verification token');
    }

    const captchaResult = await captchaService.verify(payload.captchaToken, clientIp);

    if (!captchaResult.success) {
      throw AppError.captchaFailed(
        captchaService.getErrorMessage(captchaResult.errorCodes || [])
      );
    }

    const isValidCountry = await countryService.isValidCountry(payload.countryId);

    if (!isValidCountry) {
      throw AppError.badRequest('Invalid country selected', {
        countryId: ['Selected country is not valid'],
      });
    }

    const updatedUser = await userService.updateUserVerification(tokenValidation.userId, {
      fullname: payload.fullname,
      countryId: payload.countryId,
      address: payload.address,
    });

    if (!updatedUser) {
      throw AppError.internal('Failed to update user verification');
    }

    const redirectUrl = payload.referrer || '/verification-complete';

    const response: ApiResponse<SubmitResult> = {
      success: true,
      data: {
        success: true,
        redirectUrl,
      },
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  });

  validateToken = asyncHandler(async (req: Request, res: Response) => {
    const { token } = req.query as { token: string };

    if (!token) {
      throw AppError.badRequest('Token is required');
    }

    const validation = await userService.validateToken(token);

    const response: ApiResponse<{ valid: boolean }> = {
      success: true,
      data: { valid: validation.valid },
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  });
}

export const verificationController = new VerificationController();
