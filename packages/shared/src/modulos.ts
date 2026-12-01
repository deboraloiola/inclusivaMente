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
  }[];
}

export const MODULOS_CATALOGO: ModuloCatalogo[] = [
  {
    id: 'seriacao',
    ordem: 0,
    titulo: '0. Seriação',
    subtitulo: 'Noção de maior e menor',
    corFundo: '#80CFF3',
    corBorda: '#53B0DC',
    fases: [
      {
        id: 'seriacao-cilindros',
        titulo: 'Cilindros na base',
        descricao: 'Reconhecer e ordenar cilindros 3D sem número por altura',
        subetapas: [
          'Sim ou Não (2 cilindros)',
          '2 cilindros',
          '3 cilindros',
          '4 cilindros',
          '5 cilindros'
        ]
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
        id: 'numeros-bolinhas',
        titulo: 'Fase 1: Bolinhas',
        descricao: 'Associar quantidade de bolinhas ao número'
      },
      {
        id: 'numeros-combinacoes',
        titulo: 'Fase 2: Combinações',
        descricao: 'Linhas, bolinhas, algarismo e palavra'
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
        id: 'sequencia-lacunas',
        titulo: 'Completar sequência',
        descricao: 'Preencher lacunas com bloquinhos Montessori',
        subetapas: ['1 a 5', '1 a 10', '1 a 20']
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
        id: 'sapos-contagem',
        titulo: 'Eu vejo X sapos',
        descricao: 'Contagem associativa com animais'
      },
      {
        id: 'cachorros-casinha',
        titulo: 'Cachorros na casinha',
        descricao: 'Posicionamento 3D/AR via Bottom HUD'
      },
      {
        id: 'estrelas-ten-frame',
        titulo: 'Estrelas no Ten-Frame',
        descricao: 'Contar estrelas em grade de 10',
        subetapas: ['HUD 3D', '2D', 'Mesa 3D', 'Modo Mediado']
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
        id: 'decimal-cilindros',
        titulo: 'Cilindros de Ordem',
        descricao: 'Comparar grandezas decimais',
        subetapas: ['1, 2, 3, 4', '1, 10, 100, 1000', 'Aleatório']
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
        id: 'operacoes-basicas',
        titulo: 'Quadro de Operações',
        descricao: 'Resolver com apoio visual concreto e bloquinhos',
        subetapas: ['Adição', 'Subtração', 'Multiplicação', 'Divisão']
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
