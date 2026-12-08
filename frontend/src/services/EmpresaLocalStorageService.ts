import type { IEmpresa } from '../models';
import type { ICrudService } from './interfaces/ICrudService';

export class EmpresaLocalStorageService implements ICrudService<IEmpresa> {
    private readonly KEY = 'linketinder_empresas';

    async listar(): Promise<IEmpresa[]> {
        const data = localStorage.getItem(this.KEY);
        return data ? JSON.parse(data) : [];
    }

    async adicionar(empresa: IEmpresa): Promise<void> {
        const lista = await this.listar();
        lista.push(empresa);
        localStorage.setItem(this.KEY, JSON.stringify(lista));
    }

    async deletar(id: string): Promise<void> {
        const lista = await this.listar();
        const novaLista = lista.filter(c => c.id !== id);
        localStorage.setItem(this.KEY, JSON.stringify(novaLista));
    }
}