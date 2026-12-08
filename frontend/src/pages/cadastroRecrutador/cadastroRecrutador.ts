import './cadastro-recrutador.css';

import { RecrutadorApiService } from '../../services/RecrutadorApiService';
import { AuthApiService } from '../../services/AuthApiService';
import { CadastroRecrutadorController } from '../../controllers/CadastroRecrutadorController';

const servicoApi = new RecrutadorApiService();
const authService = new AuthApiService();

const controller = new CadastroRecrutadorController(servicoApi, authService);

controller.iniciar();