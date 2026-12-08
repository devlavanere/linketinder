import './cadastro-candidato.css';

import { CandidatoApiService } from '../../services/CandidatoApiService';
import { CompetenciaApiService } from '../../services/CompetenciaApiService';
import { CadastroCandidatoController } from '../../controllers/CadastroCandidatoController';

const servicoApi = new CandidatoApiService();
const competenciaApi = new CompetenciaApiService();

const controller = new CadastroCandidatoController(servicoApi, competenciaApi);

controller.iniciar();