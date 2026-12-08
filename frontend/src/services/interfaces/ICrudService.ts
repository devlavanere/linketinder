export interface ICrudService<T> {
    listar(): Promise<T[]>;
    adicionar(item: T): Promise<number | void>;
    deletar(id: string): Promise<void>;
}