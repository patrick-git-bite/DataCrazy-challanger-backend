// src/dao/PessoaDAO.ts
import { Prisma, Pessoa as PrismaPessoa } from '@prisma/client';
import { Database } from '../database/Database';
import { CacheService } from '../cache/CacheService';
import { Pessoa, PessoaInput } from '../types/Pessoa';

export class PessoaDAO {
  private prisma = Database.getInstance();
  private cache: CacheService;
  private cacheTTL: number;

  constructor(cacheTTL: number = 300) {
    this.cache = new CacheService(cacheTTL);
    this.cacheTTL = cacheTTL;
    
    // Limpeza periódica do cache expirado
    setInterval(() => {
      const cleaned = this.cache.cleanup();
      if (cleaned > 0) {
        console.log(`🧹 Limpeza automática: ${cleaned} itens expirados removidos`);
      }
    }, 60000);
  }

  // ========== CRUD BÁSICO COM PRISMA ==========

  async create(pessoaData: PessoaInput): Promise<Pessoa> {
    console.log(`📝 Criando pessoa: ${pessoaData.nome}`);
    
    try {
      const pessoa = await this.prisma.pessoa.create({
        data: pessoaData
      });

      this.invalidateCacheForPessoa(pessoa);
      console.log(`✅ Pessoa criada com ID: ${pessoa.id}`);
      
      return this.mapToPessoa(pessoa);
    } catch (error) {
      console.error('❌ Erro ao criar pessoa:', error);
      throw error;
    }
  }

  async getById(id: number): Promise<Pessoa | null> {
    console.log(`🔍 Buscando pessoa por ID: ${id}`);
    
    const cacheKey = `pessoa:id:${id}`;
    const cached = this.cache.get<Pessoa>(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      const pessoa = await this.prisma.pessoa.findUnique({
        where: { id }
      });

      if (!pessoa) {
        return null;
      }

      const result = this.mapToPessoa(pessoa);
      this.cache.set(cacheKey, result, this.cacheTTL);
      
      return result;
    } catch (error) {
      console.error(`❌ Erro ao buscar pessoa ID ${id}:`, error);
      return null;
    }
  }

  async update(id: number, pessoaData: Partial<PessoaInput>): Promise<Pessoa | null> {
    console.log(`✏️ Atualizando pessoa ID: ${id}`);
    
    try {
      const pessoa = await this.prisma.pessoa.update({
        where: { id },
        data: pessoaData
      });

      this.invalidateCacheForPessoa(pessoa);
      console.log(`✅ Pessoa ID ${id} atualizada`);
      
      return this.mapToPessoa(pessoa);
    } catch (error) {
      console.error(`❌ Erro ao atualizar pessoa ID ${id}:`, error);
      return null;
    }
  }

  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deletando pessoa ID: ${id}`);
    
    try {
      const pessoa = await this.prisma.pessoa.findUnique({ where: { id } });
      if (pessoa) {
        this.invalidateCacheForPessoa(pessoa);
      }

      await this.prisma.pessoa.delete({
        where: { id }
      });
      
      console.log(`✅ Pessoa ID ${id} deletada`);
      return true;
    } catch (error) {
      console.error('❌ Erro ao deletar pessoa:', error);
      return false;
    }
  }

  async findByName(nome: string): Promise<Pessoa[]> {
    console.log(`🔍 Buscando pessoa por nome: ${nome}`);
    
    try {
      const pessoas = await this.prisma.pessoa.findMany({
        where: {
          nome: {
            contains: nome
          }
        }
      });

      return pessoas.map(p => this.mapToPessoa(p));
    } catch (error) {
      console.error(`❌ Erro ao buscar por nome "${nome}":`, error);
      return [];
    }
  }

  // ========== MÉTODOS COM SQL NATIVO E CACHE ==========

  async findByEmail(email: string): Promise<Pessoa | null> {
    console.log(`🔍 Buscando pessoa por email (SQL nativo): ${email}`);
    
    try {
      const sql = `SELECT * FROM pessoas WHERE email = ? LIMIT 1`;
      const cacheKey = this.cache.generateHash(`${sql}:${email}`);
      
      const cached = this.cache.get<Pessoa>(cacheKey);
      if (cached) {
        console.log('✅ Retornando do cache (email)');
        return cached;
      }

      const rawResult = await this.prisma.$queryRaw<PrismaPessoa[]>(
        Prisma.sql`SELECT * FROM pessoas WHERE email = ${email} LIMIT 1`
      );
      
      if (rawResult.length === 0) {
        return null;
      }

      const pessoa = this.mapToPessoa(rawResult[0]);
      this.cache.set(cacheKey, pessoa, this.cacheTTL);
      console.log('💾 Armazenado no cache (email)');
      
      return pessoa;
    } catch (error) {
      console.error(`❌ Erro ao buscar por email "${email}":`, error);
      return null;
    }
  }

  async findByTelefone(telefone: string): Promise<Pessoa | null> {
    console.log(`🔍 Buscando pessoa por telefone (SQL nativo): ${telefone}`);
    
    try {
      const sql = `SELECT * FROM pessoas WHERE telefone = ? LIMIT 1`;
      const cacheKey = this.cache.generateHash(`${sql}:${telefone}`);
      
      const cached = this.cache.get<Pessoa>(cacheKey);
      if (cached) {
        console.log('✅ Retornando do cache (telefone)');
        return cached;
      }

      const rawResult = await this.prisma.$queryRaw<PrismaPessoa[]>(
        Prisma.sql`SELECT * FROM pessoas WHERE telefone = ${telefone} LIMIT 1`
      );
      
      if (rawResult.length === 0) {
        return null;
      }

      const pessoa = this.mapToPessoa(rawResult[0]);
      this.cache.set(cacheKey, pessoa, this.cacheTTL);
      console.log('💾 Armazenado no cache (telefone)');
      
      return pessoa;
    } catch (error) {
      console.error(`❌ Erro ao buscar por telefone "${telefone}":`, error);
      return null;
    }
  }

  // ========== MÉTODOS ADICIONAIS ==========

  async listAll(): Promise<Pessoa[]> {
    console.log('📋 Listando todas as pessoas');
    
    try {
      const pessoas = await this.prisma.pessoa.findMany({
        orderBy: { nome: 'asc' }
      });

      return pessoas.map(p => this.mapToPessoa(p));
    } catch (error) {
      console.error('❌ Erro ao listar pessoas:', error);
      return [];
    }
  }

  async search(searchTerm: string): Promise<Pessoa[]> {
    console.log(`🔎 Buscando por termo: ${searchTerm}`);
    
    try {
      const pessoas = await this.prisma.pessoa.findMany({
        where: {
          OR: [
            { nome: { contains: searchTerm } },
            { email: { contains: searchTerm } },
            { cpf: { contains: searchTerm } },
            { telefone: { contains: searchTerm } }
          ]
        }
      });

      return pessoas.map(p => this.mapToPessoa(p));
    } catch (error) {
      console.error(`❌ Erro na busca por "${searchTerm}":`, error);
      return [];
    }
  }

  // ========== MÉTODOS AUXILIARES ==========

  private mapToPessoa(prismaPessoa: PrismaPessoa): Pessoa {
    return {
      id: prismaPessoa.id,
      nome: prismaPessoa.nome,
      idade: prismaPessoa.idade,
      cpf: prismaPessoa.cpf,
      email: prismaPessoa.email,
      telefone: prismaPessoa.telefone,
      endereco: prismaPessoa.endereco || undefined,
      criadoEm: prismaPessoa.criadoEm,
      atualizadoEm: prismaPessoa.atualizadoEm
    };
  }

  private invalidateCacheForPessoa(pessoa: PrismaPessoa): void {
    const cacheKeys = [
      `pessoa:id:${pessoa.id}`,
      this.cache.generateHash(`SELECT * FROM pessoas WHERE email = ?:${pessoa.email}`),
      this.cache.generateHash(`SELECT * FROM pessoas WHERE telefone = ?:${pessoa.telefone}`)
    ];

    cacheKeys.forEach(key => this.cache.delete(key));
    console.log(`🗑️ Cache invalidado para pessoa ID: ${pessoa.id}`);
  }

  getCacheStats() {
    return this.cache.getStats();
  }

  clearCache(): void {
    this.cache.clear();
    console.log('🧹 Cache do PessoaDAO limpo');
  }

  async findByEmailWithCacheDemonstration(email: string): Promise<{
    pessoa: Pessoa | null;
    fromCache: boolean;
    cacheStats: any;
  }> {
    console.log(`🎯 Demonstração de cache para email: ${email}`);
    
    const startTime = Date.now();
    const pessoa = await this.findByEmail(email);
    const endTime = Date.now();
    
    return {
      pessoa,
      fromCache: this.cache.has(
        this.cache.generateHash(`SELECT * FROM pessoas WHERE email = ?:${email}`)
      ),
      cacheStats: {
        ...this.getCacheStats(),
        queryTime: `${endTime - startTime}ms`
      }
    };
  }
}