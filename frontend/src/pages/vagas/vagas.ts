import './vagas.css';

import { VagaApiService } from '../../services/VagaApiService';
import { AuthApiService } from '../../services/AuthApiService';
import { CandidatoApiService } from '../../services/CandidatoApiService';
import { MatchApiService } from '../../services/MatchApiService';
import { AfinidadeService } from '../../services/AfinidadeService';
import { VagasController } from '../../controllers/VagasController';

const vagaService = new VagaApiService();
const authService = new AuthApiService();
const candidatoService = new CandidatoApiService();
const matchService = new MatchApiService();
const afinidadeService = new AfinidadeService();

const controller = new VagasController(
    vagaService,
    authService,
    candidatoService,
    matchService,
    afinidadeService
);

controller.iniciar();
