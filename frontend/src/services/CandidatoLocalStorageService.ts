import type { ICandidato } from '../models';
import type { ICrudService } from './interfaces/ICrudService';

export class CandidatoLocalStorageService implements ICrudService<ICandidato> {
    private readonly KEY = 'linketinder_candidatos';

    async listar(): Promise<ICandidato[]> {
        const data = localStorage.getItem(this.KEY);
        return data ? JSON.parse(data) : [];
    }

    async adicionar(candidato: ICandidato): Promise<void> {
        const lista = await this.listar();
        lista.push(candidato);
        localStorage.setItem(this.KEY, JSON.stringify(lista));
    }

    async deletar(id: string): Promise<void> {
        const lista = await this.listar();
        const novaLista = lista.filter(c => c.id !== id);
        localStorage.setItem(this.KEY, JSON.stringify(novaLista));
    }
}