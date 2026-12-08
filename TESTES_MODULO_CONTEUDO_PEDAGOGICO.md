# Lista de Avaliação 3 — Engenharia de Software

- **Aluna:** Débora Monte Loiola (Matrícula: 566813)
- **Aplicação:** InclusivaMente Matemática
- **Módulo Escolhido:** **1.2.1 Módulo de Conteúdo Pedagógico** — *Biblioteca de atividades de contagem, operações básicas e geometria, estruturadas em níveis progressivos de dificuldade.*
- **Ferramenta de Testes Automatizados:** **Node.js Test Runner (`node:test` + `node:assert/strict`)** com execução TypeScript via **`tsx`**.

---

## 1. Estrutura dos Arquivos do Módulo e dos Testes

- **`apps/web/src/lib/conteudoPedagogico.ts`**: Biblioteca central do Módulo de Conteúdo Pedagógico integrada diretamente aos componentes da aplicação (`Module2Sequencia.tsx`, `MinhocaOrderActivity.tsx`, `TenFrameActivity.tsx`, `CasinhaAnimaisActivity.tsx`, `Module5Operacoes.tsx` e `Module6Geometria.tsx`).
- **`apps/web/src/lib/conteudoPedagogico.test.ts`**: Suíte com **15 testes unitários automatizados** (`CT01` a `CT15`) cobrindo contagem, operações básicas e geometria em níveis progressivos de dificuldade.

---

## 2. Resumo dos 15 Testes Unitários Implementados

| ID | Categoria | O que é validado |
| :--- | :--- | :--- |
| **CT01** | Catálogo Progressivo | Ordenação crescente (`ordem`) dos módulos pedagógicos e unicidade global dos IDs de todas as fases. |
| **CT02** | Catálogo Progressivo | Estruturação dos 4 níveis e 4 subetapas de operações, subetapas progressivas do Ten-Frame (`1 a 10`, `11 a 20`) e trilha 2D → 3D de geometria. |
| **CT03** | Contagem (Sequências) | Progressão das faixas numéricas nas sequências com lacunas (`1 a 5` → `1 a 10` → `1 a 20`) e fallback seguro. |
| **CT04** | Contagem (Sequências) | Existência de exatamente 1 lacuna (`null`), passo aritmético `+1` ao preencher com `answer` e 4 alternativas únicas contendo a resposta. |
| **CT05** | Contagem (Minhoquinha) | Ordenação estritamente crescente no Nível 1 (`minhoca-crescente`) e estritamente decrescente no Nível 2 (`minhoca-decrescente`). |
| **CT06** | Contagem (Minhoquinha) | Alternância progressiva de representações (`numeral`, `bolinhas`, `linhas`), decomposição em barrinhas e descrição acessível singular/plural. |
| **CT07** | Contagem (Ten-Frame) | Transição de contagem apoiada com números no Nível 1 (`showNumbers: true`) para contagem autônoma no Nível 2 (`showNumbers: false`) e quadro duplo `11 a 20`. |
| **CT08** | Contagem (Ten-Frame) | Restrição dos distratores à faixa ativa (`[min, max]`) e garantia da resposta correta entre as 3 primeiras cartas. |
| **CT09** | Contagem (Casinha 1:1) | Progressão de 1 espécie (Nível 1) para 2 espécies (Nível 2) e 3 espécies (Nível 3) com instruções gramaticalmente corretas. |
| **CT10** | Operações Básicas | Exatidão matemática de todas as questões de `Adição (+)` , `Subtração (−)`, `Multiplicação (×)` e `Divisão (÷)` inteira exata. |
| **CT11** | Operações Básicas | Progressão de abstração visual nos 4 níveis: `número+número=número` → `número+símbolo=número` → `símbolo+símbolo=número` → `símbolo+símbolo=símbolo`. |
| **CT12** | Operações Básicas | Reposicionamento acessível da resposta entre os 3 primeiros slots e feedback construtivo não punitivo em tentativas incorretas. |
| **CT13** | Geometria (2D) | Ciclo completo das figuras planas (`circulo`, `triangulo`, `retangulo`, `quadrado`), propriedades de lados/cantos e dicas geométricas específicas ao errar. |
| **CT14** | Geometria (3D) | Contagem de faces, arestas e vértices dos sólidos espaciais e verificação da Relação de Euler ($V - A + F = 2$) em todos os poliedros convexos. |
| **CT15** | Geometria (Planificação) | Normalização contínua sem erro (`0..1`) do controle de abertura/fechamento de sólidos 3D, inclusive para entradas extremas (`< 0`, `> 100`, `NaN`). |

---

## 3. Passo a Passo: Como Rodar os Testes e a Aplicação

### Pré-requisitos
- **Node.js** `20.12+` (recomendado `22+`)
- **npm** `10+`
- **Git**

### Passo 1 — Clonar o repositório e acessar a pasta
```bash
git clone <URL_DO_REPOSITORIO_GITHUB>
cd inclusivaMente
```

### Passo 2 — Instalar as dependências e compilar o pacote compartilhado
```bash
npm install
npm --workspace=packages/shared run build
```

### Passo 3 — Executar os testes unitários do Módulo de Conteúdo Pedagógico (15 testes)
Para rodar **exclusivamente** os 15 testes unitários do **Módulo 1.2.1 (Conteúdo Pedagógico)**:
```bash
npm run test:pedagogico
```

*(Opcional)* Para rodar **toda a suíte de testes do monorepo** (`packages/shared`, `apps/api` e `apps/web`):
```bash
npm test
```

Saída esperada do módulo (`npm run test:pedagogico`):
```text
▶ 1.2.1 Módulo de Conteúdo Pedagógico — Catálogo e Estrutura Progressiva
  ✔ CT01 - organiza os módulos de contagem, operações e geometria em ordem crescente e com fases únicas
  ✔ CT02 - estrutura níveis e subetapas progressivas em contagem, operações básicas e geometria
▶ 1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Atividades de Contagem
  ✔ CT03 - progride as faixas numéricas nas sequências com lacunas (1-5, 1-10 e 1-20)
  ✔ CT04 - garante lacuna única, progressão aritmética de passo +1 e alternativas únicas nas sequências
  ✔ CT05 - gera ordenação estritamente crescente no Nível 1 e decrescente no Nível 2 da Minhoquinha
  ✔ CT06 - alterna representações visuais (numeral, bolinhas, linhas) e decompõe barrinhas na Minhoquinha
  ✔ CT07 - diferencia contagem apoiada (Nível 1) de contagem autônoma (Nível 2) e subetapa 11-20 no Ten-Frame
  ✔ CT08 - restringe distratores à faixa ativa e mantém a resposta entre as 3 primeiras cartas no Ten-Frame
  ✔ CT09 - aumenta progressivamente as categorias de animais (1, 2 e 3 espécies) e formata instruções na Casinha
▶ 1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Operações Básicas
  ✔ CT10 - valida a exatidão aritmética de todas as questões de Adição, Subtração, Multiplicação e Divisão
  ✔ CT11 - progride os modos visuais do numérico ao simbólico ao longo dos 4 níveis de operações
  ✔ CT12 - posiciona a resposta correta entre as 3 primeiras cartas e emite feedback não punitivo nas operações
▶ 1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Geometria (2D e 3D)
  ✔ CT13 - percorre todas as figuras planas 2D e fornece dica geométrica específica sem punição ao errar
  ✔ CT14 - valida faces, arestas e vértices dos sólidos 3D e a Relação de Euler (V - A + F = 2) nos poliedros
  ✔ CT15 - normaliza continuamente o controle de planificação 3D entre 0 e 1 sem erros em valores extremos
ℹ tests 15 | suites 4 | pass 15 | fail 0
```

### Passo 4 — Rodar a aplicação web localmente para validar o módulo em execução
Não é necessário configurar banco de dados PostgreSQL nem arquivo `.env` para executar todas as atividades pedagógicas localmente:

```bash
npm run dev:web
```

1. Abra o navegador em **`http://localhost:4321`**.
2. Clique em **Pular introdução** (ou conclua o onboarding), selecione **"Usar sem conta neste aparelho"** e crie um perfil de aluno local (aceitando o termo LGPD).
3. No **Hub de Trilhas**, acesse e interaja com as atividades do Módulo de Conteúdo Pedagógico:
   - **Contagem:** *2. Contagem e ordenação* (Minhoquinha e Sequências 1–5, 1–10, 1–20) e *3. Associação 1:1* (Animais na Casinha e Estrelas no Ten-Frame);
   - **Operações Básicas:** *5. Operações* (Níveis 1 a 4 com Adição, Subtração, Multiplicação e Divisão);
   - **Geometria:** *Geometria Espacial* (Figuras planas 2D, Planificação 3D sem erro e Faces, arestas e vértices).
