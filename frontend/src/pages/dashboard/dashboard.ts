import './dashboard.css';

import { AuthApiService } from '../../services/AuthApiService';
import { EmpresaApiService } from '../../services/EmpresaApiService';
import { CandidatoApiService } from '../../services/CandidatoApiService';
import { VagaApiService } from '../../services/VagaApiService';
import { RecrutadorApiService } from '../../services/RecrutadorApiService';
import { MatchApiService } from '../../services/MatchApiService';
import { AfinidadeService } from '../../services/AfinidadeService';
import { DashboardController } from '../../controllers/DashboardController';

const authService = new AuthApiService();
const empresaService = new EmpresaApiService();
const candidatoService = new CandidatoApiService();
const vagaService = new VagaApiService();
const recrutadorService = new RecrutadorApiService();
const matchService = new MatchApiService();
const afinidadeService = new AfinidadeService();

const controller = new DashboardController(
    authService,
    empresaService,
    candidatoService,
    vagaService,
    recrutadorService,
    matchService,
    afinidadeService
);

controller.iniciar();
