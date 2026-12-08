import type { IEmpresa } from '../models';
import type { ICrudService } from './interfaces/ICrudService';

export class EmpresaApiService implements ICrudService<IEmpresa> {
    private readonly API_URL = 'http://localhost:8080/api/empresas';

    async listar(): Promise<IEmpresa[]> {
        try {
            const resposta = await fetch(this.API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!resposta.ok) {
                const erro = await resposta.json();
                throw new Error(erro.erro || 'Erro ao listar empresas.');
            }

            const dados = await resposta.json();
            return dados.map((emp: { id: number; descricao?: string }) => ({
                id: String(emp.id),
                nome: 'Empresa Confidencial',
                email: '',
                cnpj: '',
                pais: '',
                estado: '',
                cep: '',
                descricao: emp.descricao ?? '',
                competencias: []
            }));
        } catch (erro) {
            console.error('Falha de comunicação ao listar empresas:', erro);
            throw erro;
        }
    }

    async adicionar(empresa: IEmpresa): Promise<number | void> {
        const cnpjLimpo = empresa.cnpj.replace(/\D/g, '');
        const cepLimpo = empresa.cep.replace(/\D/g, '');

        const payloadGroovy = {
            nome: empresa.nome.trim(),
            cnpj: cnpjLimpo,
            email: empresa.email.trim(),
            senha: empresa.senha || 'Senha@123',
            pais: empresa.pais?.trim() || empresa.estado.trim(),
            cep: cepLimpo,
            descricao: empresa.descricao.trim()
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
            throw new Error(erro.erro || 'Erro ao cadastrar empresa.');
        } catch (erro) {
            console.error('Falha de comunicação ao cadastrar empresa:', erro);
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
                throw new Error(erro.erro || 'Erro ao deletar empresa.');
            }
        } catch (erro) {
            console.error('Falha de comunicação ao deletar empresa:', erro);
            throw erro;
        }
    }
}