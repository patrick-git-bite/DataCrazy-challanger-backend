// src/database/Database.ts
import { PrismaClient } from '@prisma/client';

export class Database {
  private static instance: PrismaClient;

  // Singleton pattern para garantir uma única instância do Prisma Client
  public static getInstance(): PrismaClient {
    if (!Database.instance) {
      Database.instance = new PrismaClient({
        log: ['query', 'info', 'warn', 'error'],
      });
      console.log('✅ Database connection established');
    }
    return Database.instance;
  }

  // Método para obter conexão raw para SQL nativo
  public static async getRawConnection() {
    const prisma = Database.getInstance();
    return prisma.$queryRaw;
  }

  // Fechar conexão (para uso em testes ou shutdown)
  public static async disconnect(): Promise<void> {
    if (Database.instance) {
      await Database.instance.$disconnect();
      console.log('🔌 Database connection closed');
    }
  }
}
