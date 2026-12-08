import type { IUsuarioSessao } from '../models';
import type { IAuthService } from './interfaces/IAuthService';

export class AuthApiService implements IAuthService {
    private readonly API_URL = 'http://localhost:8080/api/login';
    private readonly SESSION_KEY = 'linketinder_session';

    async login(email: string, senha: string): Promise<IUsuarioSessao | null> {
        try {
            const resposta = await fetch(this.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            if (resposta.ok) {
                const dados = await resposta.json();
                const sessao: IUsuarioSessao = {
                    id: String(dados.id),
                    tipo: dados.tipo,
                    nome: dados.nome
                };
                localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessao));
                return sessao;
            }

            if (resposta.status === 401) {
                return null;
            }

            const erro = await resposta.json();
            throw new Error(erro.erro || 'Falha ao autenticar no servidor.');
        } catch (erro) {
            console.error('Erro de comunicação no login:', erro);
            throw erro;
        }
    }

    getCurrentUser(): IUsuarioSessao | null {
        const data = localStorage.getItem(this.SESSION_KEY);
        return data ? (JSON.parse(data) as IUsuarioSessao) : null;
    }

    logout(): void {
        localStorage.removeItem(this.SESSION_KEY);
    }
}