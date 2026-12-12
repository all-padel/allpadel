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
import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { validateBody, validateQuery } from './validate.js';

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

const app = express();
app.use(express.json());
app.post('/teams', validateBody(CreateTeamDto), (req, res) => {
  res.json({ isDto: req.body instanceof CreateTeamDto, body: req.body });
});
app.get('/teams', validateQuery(PageQueryDto), (_req, res) => {
  res.json(res.locals.query);
});

describe('validateBody', () => {
  it('laisse passer un corps valide, converti en instance du DTO', async () => {
    const body = {
      name: 'Les Bandejas',
      players: [{ email: 'a@b.fr' }, { email: 'c@d.fr' }],
    };
    const res = await request(app).post('/teams').send(body);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ isDto: true, body });
  });

  it('renvoie 400 avec le chemin de chaque champ invalide, y compris imbriqué', async () => {
    const res = await request(app)
      .post('/teams')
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
    const res = await request(app)
      .post('/teams')
      .send({
        name: 'X',
        players: [{ email: 'a@b.fr' }, { email: 'c@d.fr' }],
        isAdmin: true,
      });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('isAdmin');
  });
});

describe('validateQuery', () => {
  it('convertit les nombres de la query string', async () => {
    const res = await request(app).get('/teams?pageSize=20');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ pageSize: 20 });
  });

  it('refuse une valeur hors bornes', async () => {
    const res = await request(app).get('/teams?pageSize=500');
    expect(res.status).toBe(400);
  });
});
