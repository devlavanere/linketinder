import type { IUsuarioSessao } from '../../models';

export interface IAuthService {
    login(credencial: string, senhaOuTipo: string): Promise<IUsuarioSessao | null>;
    getCurrentUser(): IUsuarioSessao | null;
    logout(): void;
}