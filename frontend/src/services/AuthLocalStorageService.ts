import type { IUsuarioSessao } from '../models';
import type { IAuthService } from './interfaces/IAuthService';

export class AuthLocalStorageService implements IAuthService {
    private readonly SESSION_KEY = 'linkedin_service';

    async login(id: string, tipo: string): Promise<IUsuarioSessao | null> {
        const perfil: 'candidato' | 'empresa' = tipo === 'empresa' ? 'empresa' : 'candidato';
        const session: IUsuarioSessao = { id, tipo: perfil };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        return session;
    }

    getCurrentUser(): IUsuarioSessao | null {
        const data = localStorage.getItem(this.SESSION_KEY);
        return data ? (JSON.parse(data) as IUsuarioSessao) : null;
    }

    logout(): void {
        localStorage.removeItem(this.SESSION_KEY);
    }
}