package linketinder.controller

import linketinder.dao.AuthDAO
import linketinder.service.AuthService

class AuthController {
    private AuthService authService

    AuthController() {
        this.authService = new AuthService(new AuthDAO())
    }

    Map<String, Object> login(String email, String senha) {
        return authService.login(email, senha)
    }
}
