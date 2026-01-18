import type { Request, Response } from 'express';

import type { ApiResponse } from '@shared/types/api.types.js';
import type { Country } from '@shared/types/country.types.js';
import type { UserFormData } from '@shared/types/user.types.js';

import { userService } from '@server/services/user.service.js';
import { countryService } from '@server/services/country.service.js';
import { captchaService } from '@server/services/captcha.service.js';
import { asyncHandler, AppError } from '@server/middleware/errorHandler.js';

export class MeliApiController {
  getInitialData = asyncHandler(async (req: Request, res: Response) => {
    const { token } = req.query as { token: string };

    const tokenValidation = await userService.validateToken(token);

    if (!tokenValidation.valid || !tokenValidation.userId) {
      throw AppError.unauthorized('Invalid or expired verification token');
    }

    const [userData, countries] = await Promise.all([
      userService.getUserFormData(tokenValidation.userId),
      countryService.getAllCountries(),
    ]);

    if (!userData) {
      throw AppError.notFound('User not found');
    }

    const response: ApiResponse<{
      user: UserFormData;
      countries: Country[];
      captchaSiteKey: string;
    }> = {
      success: true,
      data: {
        user: userData,
        countries,
        captchaSiteKey: captchaService.getSiteKey(),
      },
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  });

  getCountries = asyncHandler(async (_req: Request, res: Response) => {
    const countries = await countryService.getAllCountries();

    const response: ApiResponse<Country[]> = {
      success: true,
      data: countries,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  });
}

export const meliApiController = new MeliApiController();
