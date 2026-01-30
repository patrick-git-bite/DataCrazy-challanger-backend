# 🚀 Datacrazy Backend Challenge

## 📋 Sobre o Projeto
Implementação completa de um sistema de Data Access Object (DAO) utilizando Prisma ORM, SQL nativo e uma camada de cache inteligente. Este projeto atende aos requisitos do desafio técnico Datacrazy para backend.

## 🎯 Funcionalidades Implementadas

### ✅ **Funcionalidades Principais**
- **Prisma ORM** como ConnectionFactory (padrão Singleton)
- **SQL nativo** com proteção contra SQL injection
- **Cache em memória** com TTL configurável (5 minutos padrão)
- **Cache eviction automático** em operações de update/delete
- **Estatísticas de cache** em tempo real (hit rate, tamanho, etc.)
- **Métodos DAO completos**:
  - `create()` / `delete()` / `update()` / `getById()` / `findByName()`
  - `findByEmail()` (SQL nativo + cache)
  - `findByTelefone()` (SQL nativo + cache)

### 🔧 **Tecnologias Utilizadas**
- **TypeScript** - Tipagem estática
- **Prisma ORM** - ORM e migrations
- **SQLite** - Banco de dados (pode ser trocado por PostgreSQL/MySQL)
- **Node.js** - Runtime JavaScript

## 🏗️ Arquitetura do Projeto

datacrazy-backend/
├── src/
│ ├── cache/
│ │ └── CacheService.ts # Camada de cache (Map + SHA256)
│ ├── dao/
│ │ └── PessoaDAO.ts # Data Access Object
│ ├── database/
│ │ └── Database.ts # Connection Factory (Singleton)
│ ├── types/
│ │ └── Pessoa.ts # Interfaces TypeScript
│ └── index.ts # Demonstração/teste
├── prisma/
│ ├── schema.prisma # Schema do banco
│ └── migrations/ # Migrations do Prisma
└── package.json

text

## 🚀 Como Executar

### **Pré-requisitos**
- Node.js 16+ 
- npm ou yarn

### **Passo a passo**

```bash
# 1. Clonar o repositório
git clone <https://github.com/patrick-git-bite/DataCrazy-challanger>
cd datacrazy-backend

# 2. Instalar dependências
npm install

# 3. Configurar ambiente
cp .env.example .env
# Edite o .env se necessário (SQLite já configurado)

# 4. Rodar migrações do banco
npx prisma migrate dev --name init

# 5. Executar o projeto
npm run dev
Scripts Disponíveis
bash
npm run dev      # Desenvolvimento (ts-node)
npm run build    # Compilar TypeScript
npm run start    # Executar versão compilada
📊 Decisões Técnicas
1. Estratégia de Cache
Armazenamento: Map em memória (simples e eficiente para o desafio)

Chaves: Hash SHA256 da query SQL (garante unicidade)

TTL: 5 minutos (balance entre performance e frescor dos dados)

Eviction: Automático em operações de escrita (update/delete)

2. Segurança
SQL Injection: Todas as queries nativas usam parâmetros nomeados via Prisma.sql

Type Safety: TypeScript em todo o projeto para prevenção de erros

3. Padrões de Design
Singleton: Conexão com banco (evita múltiplas instâncias)

DAO: Abstração de acesso a dados

Separação de Responsabilidades: Cache, DAO e Database em camadas distintas

🧪 Testando a Aplicação
Ao executar npm run dev, você verá uma demonstração completa que testa:

Criação de pessoa com cache invalidation

Busca por ID (cache miss → cache hit)

Busca por email (SQL nativo + cache)

Busca por telefone (SQL nativo + cache)

Atualização com cache eviction automático

Estatísticas de cache em tempo real

Deleção com cache cleanup

📈 Exemplo de Saída
text
🚀 Iniciando teste do PessoaDAO com cache inteligente
===================================================

1. 📝 Criando nova pessoa...
✅ Pessoa criada: João Silva (ID: 1)

2. 🔍 Buscando pessoa por ID...
❌ Cache miss: pessoa:id:1...  # Primeira busca
✅ Cache hit: pessoa:id:1...   # Segunda busca (do cache)

3. 📧 Buscando por email...
✅ Retornando do cache (email) # Cache funcionando!

📊 Estatísticas do cache:
• Total de entradas: 3
• Hits: 8
• Misses: 4  
• Taxa de acerto: 66.67%
🔮 Melhorias Futuras
Para Ambiente de Produção
Redis para cache distribuído

Docker para containerização

Logging estruturado (Winston/Pino)

Monitoramento com métricas (Prometheus)

Para o Código
Testes unitários com Jest

Documentação da API com Swagger

Circuit Breaker para resiliência

Health checks para monitoramento

🤝 Como Contribuir
Faça um Fork do projeto

Crie uma branch para sua feature (git checkout -b feature/incrivel)

Commit suas mudanças (git commit -m 'Add incrível feature')

Push para a branch (git push origin feature/incrivel)

Abra um Pull Request

📄 Licença
Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

🎯 Contexto do Desafio
Este projeto foi desenvolvido como resposta ao Desafio Backend Datacrazy, que requisitava:

"Crie uma classe DAO que implemente métodos CRUD para uma entidade Pessoa, utilizando Prisma ORM. Nos métodos findByEmail e findByTelefone, use SQL nativo e implemente um sistema de cache. Preveja cache eviction quando os dados forem atualizados."

Tecnologias exigidas: Prisma ORM, SQL nativo, TypeScript, Sistema de cache.

Autor: Patrick Brando
Data: Janeiro 2026

text

## 📁 **Arquivos adicionais que precisa criar:**

### 1. **.env.example** (na raiz do projeto):
```env
DATABASE_URL="file:./dev.db"
CACHE_TTL="300"
2. LICENSE (na raiz do projeto):
text
MIT License

Copyright (c) 2026 [Patrick Brando]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.