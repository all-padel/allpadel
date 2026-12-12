// Point d'entrée du CLI TypeORM (cibles Nx migration-*). Ne pas importer depuis le code applicatif.
import { loadEnv } from '../../../config/env.js';
import { createDataSource } from './data-source.js';

export default createDataSource(loadEnv());
