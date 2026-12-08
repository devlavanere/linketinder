import type { IVaga } from '../models';
import type { ICrudService } from './interfaces/ICrudService';

export class VagaApiService implements ICrudService<IVaga> {
    private readonly API_URL = 'http://localhost:8080/api/vagas';

    async listar(): Promise<IVaga[]> {
        try {
            const resposta = await fetch(this.API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!resposta.ok) {
                const erro = await resposta.json();
                throw new Error(erro.erro || 'Erro ao listar vagas.');
            }

            const dados = await resposta.json();
            return dados.map((v: {
                id: number;
                idEmpresa: number;
                titulo: string;
                descricao: string;
                local?: string;
                competencias?: string[];
            }) => ({
                id: String(v.id),
                idEmpresa: String(v.idEmpresa),
                titulo: v.titulo,
                descricao: v.descricao,
                local: v.local ?? 'Remoto',
                competencias: Array.isArray(v.competencias) ? v.competencias : []
            }));
        } catch (erro) {
            console.error('Falha de comunicação ao listar vagas:', erro);
            throw erro;
        }
    }

    async adicionar(vaga: IVaga): Promise<number | void> {
        const payloadGroovy = {
            idEmpresa: Number(vaga.idEmpresa),
            titulo: vaga.titulo.trim(),
            descricao: vaga.descricao.trim(),
            local: vaga.local?.trim() || 'Remoto',
            competencias: vaga.competencias
        };

        try {
            const resposta = await fetch(this.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payloadGroovy)
            });

            if (resposta.status === 201) {
                const dados = await resposta.json();
                return dados.id as number;
            }

            const erro = await resposta.json();
            throw new Error(erro.erro || 'Erro ao publicar vaga.');
        } catch (erro) {
            console.error('Falha de comunicação ao publicar vaga:', erro);
            throw erro;
        }
    }

    async deletar(id: string): Promise<void> {
        try {
            const resposta = await fetch(`${this.API_URL}?id=${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!resposta.ok && resposta.status !== 204) {
                const erro = await resposta.json();
                throw new Error(erro.erro || 'Erro ao remover vaga.');
            }
        } catch (erro) {
            console.error('Falha de comunicação ao remover vaga:', erro);
            throw erro;
        }
    }
}