import type { IAuthService } from '../services/interfaces/IAuthService';

export class LoginController {
    private authService: IAuthService;

    constructor(authService: IAuthService) {
        this.authService = authService;
    }

    iniciar() {
        const form = document.getElementById('formLogin') as HTMLFormElement;

        if (form) {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                const email = (document.getElementById('emailLogin') as HTMLInputElement).value.trim();
                const senha = (document.getElementById('senhaLogin') as HTMLInputElement).value;

                try {
                    const sessao = await this.authService.login(email, senha);

                    if (!sessao) {
                        alert('E-mail ou senha inválidos. Verifique seus dados ou cadastre-se!');
                        return;
                    }

                    if (sessao.tipo === 'candidato') {
                        window.location.href = '/vagas.html';
                    } else {
                        window.location.href = '/dashboard.html';
                    }
                } catch (erro) {
                    console.error('Erro ao realizar login:', erro);
                    alert('Não foi possível conectar ao servidor. Verifique se o Tomcat está rodando.');
                }
            });
        }
    }
}