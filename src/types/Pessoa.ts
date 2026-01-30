// src/types/Pessoa.ts
export interface PessoaInput {
    nome: string;        // CORRIGIDO: estava 'name', deve ser 'nome'
    idade: number;
    cpf: string;
    email: string;
    telefone: string;
    endereco?: string;
}

export interface Pessoa extends PessoaInput {
    id: number;
    criadoEm: Date;
    atualizadoEm: Date;
}