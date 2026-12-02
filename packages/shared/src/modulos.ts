export type ModoSensorialVisual = 'mesa-3d' | 'webar';

export interface ModuloCatalogo {
  id: string;
  ordem: number;
  titulo: string;
  subtitulo: string;
  corFundo: string;
  corBorda: string;
  fases: {
    id: string;
    titulo: string;
    descricao: string;
    subetapas?: string[];
    exercicios?: number;
  }[];
}

export const MODULOS_CATALOGO: ModuloCatalogo[] = [
  {
    id: 'seriacao',
    ordem: 0,
    titulo: '0. Comece por aqui',
    subtitulo: 'Noção de maior e menor',
    corFundo: '#80CFF3',
    corBorda: '#53B0DC',
    fases: [
      {
        id: 'seriacao-sim-nao',
        titulo: 'Fase 1: Sim ou Não (2 cilindros)',
        descricao: 'Observar 2 cilindros na base e indicar se estão em ordem',
        exercicios: 3
      },
      {
        id: 'seriacao-2-cilindros',
        titulo: 'Fase 2: 2 cilindros',
        descricao: 'Ordenar 2 cilindros 3D do menor para o maior',
        exercicios: 3
      },
      {
        id: 'seriacao-3-cilindros',
        titulo: 'Fase 3: 3 cilindros',
        descricao: 'Ordenar 3 cilindros 3D do menor para o maior',
        exercicios: 3
      },
      {
        id: 'seriacao-4-cilindros',
        titulo: 'Fase 4: 4 cilindros',
        descricao: 'Ordenar 4 cilindros 3D do menor para o maior',
        exercicios: 3
      }
    ]
  },
  {
    id: 'numeros-associacao',
    ordem: 1,
    titulo: '1. O que são números',
    subtitulo: 'Associação 2D e símbolos',
    corFundo: '#B0DDC1',
    corBorda: '#82BE99',
    fases: [
      {
        id: 'numeros-tracar-1',
        titulo: 'Desenhar números: 1, 2, 3, 4',
        descricao: 'Traçar números de 1 algarismo seguindo os pontinhos',
        exercicios: 4
      },
      {
        id: 'numeros-tracar-2',
        titulo: 'Desenhar números: Dois algarismos',
        descricao: 'Traçar números variados de dois algarismos como 10, 12 e 23',
        exercicios: 4
      },
      {
        id: 'numeros-nivel-1',
        titulo: 'Nível 1: Apenas números',
        descricao: '3 espaços com algarismos iguais',
        exercicios: 2
      },
      {
        id: 'numeros-nivel-2',
        titulo: 'Nível 2: Números e bolinhas (3 opções)',
        descricao: 'Mistura algarismos e bolinhas com 1 carta distratora',
        exercicios: 2
      },
      {
        id: 'numeros-nivel-3',
        titulo: 'Nível 3: Números e bolinhas (4 opções)',
        descricao: '4 espaços com algarismos, bolinhas e distrator',
        exercicios: 2
      },
      {
        id: 'numeros-nivel-4',
        titulo: 'Nível 4: Números, bolinhas e linhas',
        descricao: 'Introduz linhas verticais em 4 espaços',
        exercicios: 2
      },
      {
        id: 'numeros-nivel-5',
        titulo: 'Nível 5: Números, bolinhas, linhas e texto',
        descricao: 'Inclui palavras escritas em 4 espaços',
        exercicios: 2
      },
      {
        id: 'numeros-nivel-6',
        titulo: 'Nível 6: Equivalência entre símbolos',
        descricao: 'Associação cruzada entre representações diferentes',
        exercicios: 4
      },
      {
        id: 'numeros-nivel-7',
        titulo: 'Nível 7: Desafio avançado',
        descricao: 'Quantidades de 5 a 10 com equivalência cruzada e 2 distratores',
        exercicios: 3
      }
    ]
  },
  {
    id: 'contagem-sequencia',
    ordem: 2,
    titulo: '2. Contagem e ordenação',
    subtitulo: 'Sequência com bloquinhos',
    corFundo: '#F5E07E',
    corBorda: '#D3BA48',
    fases: [
      {
        id: 'minhoca-crescente',
        titulo: 'Minhoquinha: Crescente (Nível 1)',
        descricao: 'Ordenar os números do menor para o maior, da cabeça para a cauda',
        exercicios: 3
      },
      {
        id: 'minhoca-decrescente',
        titulo: 'Minhoquinha: Decrescente (Nível 2)',
        descricao: 'Minhoquinha virada ao contrário para ordenar de forma decrescente',
        exercicios: 3
      },
      {
        id: 'sequencia-1-5',
        titulo: 'Sequência: 1 a 5',
        descricao: 'Completar a lacuna na sequência numérica de 1 a 5',
        exercicios: 3
      },
      {
        id: 'sequencia-1-10',
        titulo: 'Sequência: 1 a 10',
        descricao: 'Completar a lacuna na sequência numérica de 1 a 10',
        exercicios: 3
      },
      {
        id: 'sequencia-1-20',
        titulo: 'Sequência: 1 a 20',
        descricao: 'Completar a lacuna na sequência numérica de 1 a 20',
        exercicios: 3
      }
    ]
  },
  {
    id: 'associacao-um-para-um',
    ordem: 3,
    titulo: '3. Associação 1:1',
    subtitulo: 'Contar e posicionar objetos',
    corFundo: '#B49CE6',
    corBorda: '#8D72C8',
    fases: [
      {
        id: 'dourado-exploracao',
        titulo: 'Explorar Material Dourado',
        descricao: 'Conhecer unidade, dezena, centena e milhar sem operações'
      },
      {
        id: 'sapos-nivel-1',
        titulo: 'Eu vejo X sapos — Nível 1',
        descricao: 'Apenas sapos com quantidades variadas',
        exercicios: 2
      },
      {
        id: 'sapos-nivel-2',
        titulo: 'Eu vejo X sapos — Nível 2',
        descricao: 'Sapos e gato com dois espaços de resposta',
        exercicios: 2
      },
      {
        id: 'sapos-nivel-3',
        titulo: 'Eu vejo X sapos — Nível 3',
        descricao: 'Sapos, 2 gatos e cachorro',
        exercicios: 2
      },
      {
        id: 'sapos-nivel-4',
        titulo: 'Eu vejo X sapos — Nível 4',
        descricao: 'Sapos, gatos, cachorro e 1 dinossauro',
        exercicios: 2
      },
      {
        id: 'casinha-nivel-1',
        titulo: 'Animais na casinha — Nível 1',
        descricao: 'Colocar X cachorros na casinha 3D/AR',
        exercicios: 3
      },
      {
        id: 'casinha-nivel-2',
        titulo: 'Animais na casinha — Nível 2',
        descricao: 'Colocar X cachorros e Y gatos na casinha 3D/AR',
        exercicios: 3
      },
      {
        id: 'casinha-nivel-3',
        titulo: 'Animais na casinha — Nível 3',
        descricao: 'Colocar X cachorros, Y gatos e Z galinhas na casinha 3D/AR',
        exercicios: 3
      },
      {
        id: 'estrelas-nivel-1',
        titulo: 'Estrelas no Ten-Frame — Nível 1',
        descricao: 'Com número em cada estrela para apoiar a contagem',
        subetapas: ['1 a 10', '11 a 20'],
        exercicios: 3
      },
      {
        id: 'estrelas-nivel-2',
        titulo: 'Estrelas no Ten-Frame — Nível 2',
        descricao: 'Sem números nas estrelas para contagem autônoma',
        subetapas: ['1 a 10', '11 a 20'],
        exercicios: 3
      }
    ]
  },
  {
    id: 'sistema-decimal',
    ordem: 4,
    titulo: '4. Sistema Decimal',
    subtitulo: 'Material Dourado, Ábaco e Ordem',
    corFundo: '#F6AD49',
    corBorda: '#D98B26',
    fases: [
      {
        id: 'decimal-dourado',
        titulo: 'Dezena e Unidade',
        descricao: 'Compor números no Material Dourado 3D'
      },
      {
        id: 'decimal-abaco',
        titulo: 'Ábaco 3D',
        descricao: 'Representar unidade, dezena e centena'
      },
      {
        id: 'decimal-ordem-1-4',
        titulo: 'Ordem: 1, 2, 3, 4',
        descricao: 'Arrastar e ordenar números em sequência crescente',
        exercicios: 3
      },
      {
        id: 'decimal-ordem-potencias',
        titulo: 'Ordem: 1, 10, 100, 1000',
        descricao: 'Arrastar e ordenar potências de 10',
        exercicios: 3
      },
      {
        id: 'decimal-ordem-aleatorio',
        titulo: 'Ordem: Números aleatórios',
        descricao: 'Arrastar e ordenar grandezas variadas',
        exercicios: 3
      }
    ]
  },
  {
    id: 'operacoes',
    ordem: 5,
    titulo: '5. Operações',
    subtitulo: 'Adição, subtração, multiplicação e divisão',
    corFundo: '#F2B8C6',
    corBorda: '#D58B9D',
    fases: [
      {
        id: 'operacoes-nivel-1',
        titulo: 'Nível 1: Número e Número = Número',
        descricao: 'Operações com algarismos e resposta numérica',
        subetapas: ['Adição', 'Subtração', 'Multiplicação', 'Divisão'],
        exercicios: 3
      },
      {
        id: 'operacoes-nivel-2',
        titulo: 'Nível 2: Número e Símbolo = Número',
        descricao: 'Mistura algarismo com bolinhas e resposta numérica',
        subetapas: ['Adição', 'Subtração', 'Multiplicação', 'Divisão'],
        exercicios: 3
      },
      {
        id: 'operacoes-nivel-3',
        titulo: 'Nível 3: Símbolo e Símbolo = Número',
        descricao: 'Operação com bolinhas e resposta em algarismo',
        subetapas: ['Adição', 'Subtração', 'Multiplicação', 'Divisão'],
        exercicios: 3
      },
      {
        id: 'operacoes-nivel-4',
        titulo: 'Nível 4: Símbolo e Símbolo = Símbolo',
        descricao: 'Equação e resposta totalmente com símbolos visuais',
        subetapas: ['Adição', 'Subtração', 'Multiplicação', 'Divisão'],
        exercicios: 3
      }
    ]
  },
  {
    id: 'geometria-espacial',
    ordem: 6,
    titulo: 'Geometria Espacial',
    subtitulo: 'Trilha paralela: planificação e faces',
    corFundo: '#80CFF3',
    corBorda: '#53B0DC',
    fases: [
      {
        id: 'geometria-figuras-2d',
        titulo: 'Fase 0: Figuras planas (2D)',
        descricao: 'Reconhecer círculo, quadrado, triângulo e retângulo',
        exercicios: 3
      },
      {
        id: 'geometria-planificacao',
        titulo: 'Fase 1: Planificação (Sem erro)',
        descricao: 'Slider contínuo para abrir e fechar sólidos 3D'
      },
      {
        id: 'geometria-faces',
        titulo: 'Fase 2: Faces, arestas e vértices',
        descricao: 'Identificar elementos com destaque visual'
      }
    ]
  }
];
