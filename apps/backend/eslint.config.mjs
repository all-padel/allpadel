import baseConfig from '../../eslint.config.mjs';

/**
 * Règle de dépendance de la clean architecture, vérifiée par le lint :
 *   presentation → application → domain
 *   infrastructure → application → domain
 * Le domaine ne dépend de rien (ni framework, ni base de données, ni autre couche).
 */
const layer = (name, forbiddenLayers, forbiddenPackages) => ({
  files: [`src/modules/*/${name}/**/*.ts`, `src/shared/${name}/**/*.ts`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...forbiddenLayers.map((l) => ({
            group: [`**/${l}/**`, `**/${l}`],
            message: `La couche "${name}" ne doit pas dépendre de la couche "${l}".`,
          })),
          ...(forbiddenPackages.length
            ? [
                {
                  group: forbiddenPackages,
                  message: `La couche "${name}" doit rester indépendante des frameworks et des services externes.`,
                },
              ]
            : []),
        ],
      },
    ],
  },
});

const frameworks = [
  '@nestjs/*',
  'express',
  '@sentry/*',
  'rxjs',
  'typeorm',
  'typeorm/*',
  'pg',
  'pg-*',
  // validation des entrées : réservée à la présentation (DTO) et à la config
  'class-validator',
  'class-transformer',
  'joi',
];

const eslintConfig = [
  ...baseConfig,
  layer(
    'domain',
    ['application', 'infrastructure', 'presentation'],
    frameworks,
  ),
  layer('application', ['infrastructure', 'presentation'], frameworks),
  layer('infrastructure', ['presentation'], []),
];

export default eslintConfig;
