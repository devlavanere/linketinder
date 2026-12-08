export interface IPessoa {
    id: string;
    nome: string;
    email: string;
    senha?: string;
    estado: string;
    cep: string;
    descricao: string;
    competencias: string[];
}

export interface ICandidato extends IPessoa {
    sobrenome?: string;
    cpf: string;
    dataNascimento?: string;
    pais?: string;
}

export interface IEmpresa extends IPessoa {
    cnpj: string;
    pais: string;
}

export interface IVaga {
    id: string;
    idEmpresa: string;
    titulo: string;
    descricao: string;
    local?: string;
    competencias: string[];
}

export interface ICompetencia {
    id?: number;
    nome: string;
}

export interface IUsuarioSessao {
    id: string;
    tipo: 'candidato' | 'empresa';
    nome?: string;
}

export interface ICurtidaResposta {
    match: boolean;
    mensagem: string;
}

export interface IMatchCandidato {
    idMatch: number;
    idVaga: number;
    tituloVaga: string;
    idEmpresa: number;
    nomeEmpresa: string;
    emailEmpresa: string;
    descricaoEmpresa: string;
}

export interface IMatchEmpresa {
    idMatch: number;
    idVaga: number;
    tituloVaga: string;
    idCandidato: number;
    nomeCandidato: string;
    emailCandidato: string;
    descricaoCandidato: string;
}

export interface IRecrutador {
    id: number;
    nome: string;
    areaRecrutamento: string;
    descricao: string;
    idEmpresa: number;
}

export interface IRecrutadorCadastro {
    nome: string;
    email: string;
    cpf: string;
    senha: string;
    dataNascimento: string;
    areaRecrutamento: string;
    descricao: string;
    idEmpresa: number;
}