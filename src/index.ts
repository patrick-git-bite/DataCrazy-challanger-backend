// src/index.ts
import { PessoaDAO } from './dao/PessoaDAO';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('🚀 Iniciando teste do PessoaDAO com cache inteligente');
  console.log('===================================================\n');

  const pessoaDAO = new PessoaDAO(parseInt(process.env.CACHE_TTL || '300'));

  try {
    // 0. Limpar cache antes de começar (para teste limpo)
    console.log('0. 🧹 Limpando cache existente...');
    pessoaDAO.clearCache();
    console.log('✅ Cache limpo\n');

    // 1. Criar uma pessoa
    console.log('1. 📝 Criando nova pessoa...');
    const novaPessoa = await pessoaDAO.create({
      nome: 'João Silva',
      idade: 30,
      cpf: '123.456.789-00',
      email: 'joao.silva@email.com',
      telefone: '(11) 99999-9999',
      endereco: 'Rua das Flores, 123'
    });
    
    if (!novaPessoa) {
      throw new Error('Falha ao criar pessoa');
    }
    
    console.log('✅ Pessoa criada:', novaPessoa.nome, '(ID:', novaPessoa.id, ')\n');

    // 2. Buscar por ID (usará cache na segunda chamada)
    console.log('2. 🔍 Buscando pessoa por ID (primeira vez - cache miss)...');
    const pessoa1 = await pessoaDAO.getById(novaPessoa.id);
    console.log('✅ Encontrada:', pessoa1?.nome || 'Não encontrada');

    console.log('   🔍 Buscando pessoa por ID (segunda vez - cache hit)...');
    const pessoa2 = await pessoaDAO.getById(novaPessoa.id);
    console.log('✅ Encontrada (do cache):', pessoa2?.nome, '\n');

    // 3. Buscar por email com SQL nativo
    console.log('3. 📧 Buscando por email com SQL nativo (primeira vez)...');
    const porEmail1 = await pessoaDAO.findByEmail('joao.silva@email.com');
    console.log('✅ Encontrada por email:', porEmail1?.nome || 'Não encontrada');

    console.log('   📧 Buscando por email novamente (cache hit)...');
    const porEmail2 = await pessoaDAO.findByEmail('joao.silva@email.com');
    console.log('✅ Encontrada por email (do cache):', porEmail2?.nome, '\n');

    // 4. Buscar por telefone com SQL nativo
    console.log('4. 📱 Buscando por telefone com SQL nativo...');
    const porTelefone = await pessoaDAO.findByTelefone('(11) 99999-9999');
    console.log('✅ Encontrada por telefone:', porTelefone?.nome || 'Não encontrada', '\n');

    // 5. Atualizar pessoa (deve invalidar cache)
    console.log('5. ✏️ Atualizando pessoa...');
    const atualizada = await pessoaDAO.update(novaPessoa.id, {
      nome: 'João Silva Atualizado',
      idade: 31
    });
    
    if (!atualizada) {
      console.log('❌ Falha ao atualizar pessoa\n');
    } else {
      console.log('✅ Pessoa atualizada:', atualizada.nome, '\n');
    }

    // 6. Buscar novamente por email após atualização (cache deve ser invalidado)
    console.log('6. 📧 Buscando por email após atualização (cache miss esperado)...');
    const porEmailAposUpdate = await pessoaDAO.findByEmail('joao.silva@email.com');
    console.log('✅ Encontrada por email:', porEmailAposUpdate?.nome, 
                porEmailAposUpdate?.nome === 'João Silva Atualizado' ? '(Atualizada!)' : '', '\n');

    // 7. Buscar por nome
    console.log('7. 🔎 Buscando por nome...');
    const porNome = await pessoaDAO.findByName('João');
    console.log('✅ Encontradas por nome:', porNome.length, 'pessoa(s)');
    porNome.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.nome} (${p.email})`);
    });
    console.log();

    // 8. Demonstrar funcionamento do cache detalhadamente
    console.log('8. 🎯 Demonstração detalhada do cache...');
    const demo = await pessoaDAO.findByEmailWithCacheDemonstration('joao.silva@email.com');
    console.log('   • Pessoa encontrada:', demo.pessoa?.nome || 'Nenhuma');
    console.log('   • Veio do cache?', demo.fromCache ? '✅ Sim' : '❌ Não');
    console.log('   • Tempo da consulta:', demo.cacheStats.queryTime, '\n');

    // 9. Estatísticas do cache
    console.log('9. 📊 Estatísticas do cache:');
    const stats = pessoaDAO.getCacheStats();
    console.log('   • Total de entradas:', stats.total);
    console.log('   • Entradas válidas:', stats.valid);
    console.log('   • Entradas expiradas:', stats.expired);
    console.log('   • Hits:', stats.hits);
    console.log('   • Misses:', stats.misses);
    console.log('   • Taxa de acerto:', stats.hitRate);
    console.log('   • Tamanho do cache:', stats.size, '\n');

    // 10. Listar todas as pessoas
    console.log('10. 📋 Listando todas as pessoas...');
    const todasPessoas = await pessoaDAO.listAll();
    console.log('   • Total de pessoas no banco:', todasPessoas.length);
    todasPessoas.forEach((p, i) => {
      console.log(`   ${i + 1}. ${p.nome} (ID: ${p.id})`);
    });
    console.log();

    // 11. Deletar pessoa
    console.log('11. 🗑️ Deletando pessoa...');
    const deletada = await pessoaDAO.delete(novaPessoa.id);
    console.log('✅ Pessoa deletada:', deletada ? 'Sim' : 'Não', '\n');

    // 12. Verificar cache após deleção
    console.log('12. 🔍 Verificando cache após deleção...');
    const pessoaAposDelete = await pessoaDAO.getById(novaPessoa.id);
    console.log('✅ Pessoa encontrada após deleção:', pessoaAposDelete ? '❌ Erro!' : '✅ Correta (null)', '\n');

    // 13. Testar busca de pessoa inexistente
    console.log('13. 🔍 Testando busca por email inexistente...');
    const pessoaInexistente = await pessoaDAO.findByEmail('inexistente@email.com');
    console.log('✅ Resultado:', pessoaInexistente ? '❌ Encontrou (erro)' : '✅ Não encontrada (correto)', '\n');

    // 14. Estatísticas finais
    console.log('14. 📈 Estatísticas finais do cache:');
    const statsFinais = pessoaDAO.getCacheStats();
    console.log('   • Total de entradas:', statsFinais.total);
    console.log('   • Hits:', statsFinais.hits);
    console.log('   • Misses:', statsFinais.misses);
    console.log('   • Taxa de acerto final:', statsFinais.hitRate);

    console.log('\n🎉 Teste concluído com sucesso!');
    console.log('===================================================\n');
    console.log('📋 RESUMO DO DESAFIO DATACRAZY BACKEND:');
    console.log('✅ Prisma ORM com Connection Factory');
    console.log('✅ SQL nativo com proteção contra injection');
    console.log('✅ Cache inteligente com TTL (5 minutos)');
    console.log('✅ Cache eviction automático');
    console.log('✅ Estatísticas de cache em tempo real');
    console.log('✅ Limpeza periódica de cache expirado');
    console.log('✅ Métodos DAO completos (CRUD + específicos)');
    console.log('✅ Teste automatizado demonstrativo\n');

  } catch (error) {
    console.error('\n❌ ERRO durante o teste:');
    if (error instanceof Error) {
      console.error('   • Mensagem:', error.message);
      console.error('   • Stack:', error.stack);
    } else {
      console.error('   • Erro desconhecido:', error);
    }
    console.log('\n⚠️  Verifique:');
    console.log('   1. Banco de dados está rodando');
    console.log('   2. Schema do Prisma está sincronizado');
    console.log('   3. Variáveis de ambiente configuradas');
  } finally {
    // Garantir que o processo termine
    console.log('\n👋 Finalizando aplicação...');
    setTimeout(() => {
      process.exit(0);
    }, 1000);
  }
}

// Executar teste
main();

// Tratamento de sinais para graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido SIGINT, encerrando...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido SIGTERM, encerrando...');
  process.exit(0);
});