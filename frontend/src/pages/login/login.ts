import './login.css';

import { AuthApiService } from '../../services/AuthApiService';
import { LoginController } from '../../controllers/LoginController';

const authService = new AuthApiService();
const controller = new LoginController(authService);

controller.iniciar();