import {
  Body,
  Controller,
  Get,
  type INestApplication,
  NotFoundException,
  Post,
  Query,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DomainError } from '../../domain/domain-error.js';
import { configureApp } from './configure-app.js';

class PlayerDto {
  @IsEmail()
  email!: string;
}

class CreateTeamDto {
  @IsString()
  name!: string;

  @ValidateNested({ each: true })
  @ArrayMinSize(2)
  @Type(() => PlayerDto)
  players!: PlayerDto[];
}

class PageQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

@Controller('teams')
class TeamsTestController {
  @Post()
  create(@Body() dto: CreateTeamDto) {
    return {
      isDto: dto instanceof CreateTeamDto,
      isNestedDto: dto.players[0] instanceof PlayerDto,
      dto,
    };
  }

  @Get()
  list(@Query() query: PageQueryDto) {
    return query;
  }

  @Get('full')
  full() {
    throw new DomainError('TEAM_FULL', 'L’équipe est complète');
  }

  @Get('missing')
  missing() {
    throw new NotFoundException('Équipe introuvable');
  }

  @Get('boom')
  boom() {
    throw new Error('panne');
  }
}

describe('configureApp', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TeamsTestController],
    }).compile();
    app = configureApp(moduleRef.createNestApplication({ logger: false }));
    await app.init();
  });

  afterAll(() => app.close());

  const http = () => request(app.getHttpServer());
  const validTeam = {
    name: 'Les Bandejas',
    players: [{ email: 'a@b.fr' }, { email: 'c@d.fr' }],
  };

  it('préfixe les routes par /allpadel-api et convertit le corps en instances de DTO', async () => {
    const res = await http().post('/allpadel-api/teams').send(validTeam);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      isDto: true,
      isNestedDto: true,
      dto: validTeam,
    });
  });

  it('renvoie 400 VALIDATION_ERROR avec le chemin de chaque champ, y compris imbriqué', async () => {
    const res = await http()
      .post('/allpadel-api/teams')
      .send({ name: 42, players: [{ email: 'pas-un-email' }] });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map(
      (d: { field: string }) => d.field,
    );
    expect(fields).toEqual(
      expect.arrayContaining(['name', 'players', 'players.0.email']),
    );
  });

  it('refuse les champs non déclarés dans le DTO', async () => {
    const res = await http()
      .post('/allpadel-api/teams')
      .send({ ...validTeam, isAdmin: true });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('isAdmin');
  });

  it('convertit et borne les paramètres de query', async () => {
    expect((await http().get('/allpadel-api/teams?pageSize=20')).body).toEqual({
      pageSize: 20,
    });
    expect((await http().get('/allpadel-api/teams?pageSize=500')).status).toBe(
      400,
    );
  });

  it('traduit une DomainError en 422', async () => {
    const res = await http().get('/allpadel-api/teams/full');
    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      error: { code: 'TEAM_FULL', message: 'L’équipe est complète' },
    });
  });

  it('formate les erreurs HTTP et les routes inconnues', async () => {
    expect((await http().get('/allpadel-api/teams/missing')).body).toEqual({
      error: { code: 'NOT_FOUND', message: 'Équipe introuvable' },
    });
    const unknown = await http().get('/allpadel-api/inconnu');
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('NOT_FOUND');
  });

  it('renvoie 400 INVALID_JSON sur un corps mal formé', async () => {
    const res = await http()
      .post('/allpadel-api/teams')
      .set('Content-Type', 'application/json')
      .send('{"oups"');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('masque le détail des erreurs inattendues', async () => {
    const res = await http().get('/allpadel-api/teams/boom');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Erreur interne' },
    });
  });
});
