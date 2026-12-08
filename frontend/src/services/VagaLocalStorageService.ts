import type { IVaga } from '../models';
import type { ICrudService } from './interfaces/ICrudService';

export class VagaLocalStorageService implements ICrudService<IVaga> {
    private readonly KEY = 'linketinder_vaga';

    async listar(): Promise<IVaga[]> {
        const data = localStorage.getItem(this.KEY);
        return data ? JSON.parse(data) : [];
    }

    async adicionar(vaga: IVaga): Promise<void> {
        const lista = await this.listar();
        lista.push(vaga);
        localStorage.setItem(this.KEY, JSON.stringify(lista));
    }

    async deletar(id: string): Promise<void> {
        const lista = await this.listar();
        const novaLista = lista.filter(c => c.id !== id);
        localStorage.setItem(this.KEY, JSON.stringify(novaLista));
    }
}