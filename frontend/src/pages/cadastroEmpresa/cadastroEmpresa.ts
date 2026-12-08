import './cadastro-empresa.css';

import { EmpresaApiService } from '../../services/EmpresaApiService';
import { CadastroEmpresaController } from '../../controllers/CadastroEmpresaController';

const servicoApi = new EmpresaApiService();
const controller = new CadastroEmpresaController(servicoApi);

controller.iniciar();