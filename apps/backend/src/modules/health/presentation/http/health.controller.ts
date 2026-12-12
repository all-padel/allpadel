import {
  Controller,
  Get,
  Res,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  HealthResponse,
  LivenessResponse,
} from '@allpadel/shared-contracts';
import {
  HealthCheckService,
  HealthIndicatorService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import type { Response } from 'express';
import type { Env } from '../../../../config/env.js';

/**
 * GET /allpadel-api/health/live : le processus répond, sans vérifier les dépendances (liveness).
 * GET /allpadel-api/health      : vérifie aussi PostgreSQL ; 503 si une dépendance est indisponible.
 *                        Utilisé par le HEALTHCHECK Docker et la vérification après déploiement.
 */
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
    private readonly database: TypeOrmHealthIndicator,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Get('live')
  live(): LivenessResponse {
    return { status: 'ok' };
  }

  @Get()
  async check(
    @Res({ passthrough: true }) res: Response,
  ): Promise<HealthResponse> {
    res.set('Cache-Control', 'no-store');
    try {
      return (await this.health.check([
        () => this.database.pingCheck('database').withTimeout(2000),
        () =>
          this.indicators.check('app').up({
            version: this.config.get('appVersion', { infer: true }),
            uptimeSeconds: Math.round(process.uptime()),
          }),
      ])) as HealthResponse;
    } catch (error) {
      if (!(error instanceof ServiceUnavailableException)) throw error;
      res.status(503);
      return error.getResponse() as HealthResponse;
    }
  }
}
