import type { ICompetencia } from '../models';

export class CompetenciaApiService {
    private readonly API_URL = 'http://localhost:8080/api/competencias';

    async listar(): Promise<ICompetencia[]> {
        try {
            const resposta = await fetch(this.API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!resposta.ok) {
                const erro = await resposta.json();
                throw new Error(erro.erro || 'Erro ao listar competências.');
            }

            return (await resposta.json()) as ICompetencia[];
        } catch (erro) {
            console.error('Falha de comunicação ao listar competências:', erro);
            throw erro;
        }
    }

    async vincularAoCandidato(dados: {
        idCandidato?: number;
        email?: string;
        competencias: string[];
    }): Promise<void> {
        try {
            const resposta = await fetch(this.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dados)
            });

            if (resposta.status !== 201) {
                const erro = await resposta.json();
                throw new Error(erro.erro || 'Erro ao vincular competências.');
            }
        } catch (erro) {
            console.error('Falha de comunicação ao vincular competências:', erro);
            throw erro;
        }
    }
}