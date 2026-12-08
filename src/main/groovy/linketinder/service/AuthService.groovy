package linketinder.service

import linketinder.dao.AuthDAO

class AuthService {
    private AuthDAO authDAO

    AuthService(AuthDAO authDAO) {
        this.authDAO = authDAO
    }

    Map<String, Object> login(String email, String senha) {
        if(!email || email.trim().isEmpty() || !senha || senha.trim().isEmpty()) {
            throw new IllegalArgumentException("E-mail e senha são obrigatórios.")
        }
        return authDAO.autenticar(email.trim(), senha)
    }
}
