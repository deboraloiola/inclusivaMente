import '../lib/load-env.js';
import { db } from './index.js';
import { conquistas } from './schema.js';

export const DEFAULT_CONQUISTAS = [
  {
    id: 'modulo-seriacao',
    titulo: 'Explorador da Ordem',
    descricao: 'Concluiu a trilha Comece por aqui'
  },
  {
    id: 'modulo-numeros-associacao',
    titulo: 'Mestre dos Símbolos',
    descricao: 'Concluiu a trilha O que são números'
  },
  {
    id: 'modulo-contagem-sequencia',
    titulo: 'Guardião da Sequência',
    descricao: 'Concluiu a trilha Contagem e ordenação'
  },
  {
    id: 'modulo-associacao-um-para-um',
    titulo: 'Amigo dos Números',
    descricao: 'Concluiu a trilha Associação 1:1'
  },
  {
    id: 'modulo-sistema-decimal',
    titulo: 'Construtor Decimal',
    descricao: 'Concluiu a trilha Sistema Decimal'
  },
  {
    id: 'modulo-operacoes',
    titulo: 'Mestre das Operações',
    descricao: 'Concluiu a trilha Operações'
  },
  {
    id: 'modulo-geometria-espacial',
    titulo: 'Arquiteto 3D',
    descricao: 'Concluiu a trilha Geometria Espacial'
  },
  {
    id: 'primeira-atividade',
    titulo: 'Primeiro Passo',
    descricao: 'Concluiu sua primeira atividade no InclusivaMente'
  }
] as const;

export async function seedConquistas(): Promise<void> {
  await db.insert(conquistas).values([...DEFAULT_CONQUISTAS]).onConflictDoNothing();
}

const isMain = process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js');
if (isMain) {
  seedConquistas()
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
