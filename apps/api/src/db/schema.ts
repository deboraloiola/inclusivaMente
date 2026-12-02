import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  primaryKey
} from 'drizzle-orm/pg-core';

export const educadores = pgTable('educadores', {
  id: uuid('id').defaultRandom().primaryKey(),
  nome: varchar('nome', { length: 100 }).notNull(),
  email: varchar('email', { length: 180 }).notNull().unique(),
  senhaHash: text('senha_hash').notNull(),
  tipoPerfil: varchar('tipo_perfil', { length: 20 }).notNull().default('educador'),
  neonAuthUserId: varchar('neon_auth_user_id', { length: 120 }).unique(),
  criadoEm: timestamp('criado_em', { withTimezone: true }).defaultNow().notNull()
});

export const consentimentosLgpd = pgTable('consentimentos_lgpd', {
  id: uuid('id').defaultRandom().primaryKey(),
  educadorId: uuid('educador_id')
    .notNull()
    .references(() => educadores.id, { onDelete: 'cascade' }),
  alunoId: uuid('aluno_id')
    .notNull()
    .references(() => perfisAluno.id, { onDelete: 'cascade' }),
  aceito: boolean('aceito').notNull(),
  versaoTermo: varchar('versao_termo', { length: 20 }).notNull(),
  aceitoEm: timestamp('aceito_em', { withTimezone: true }).defaultNow().notNull()
});

export const perfisAluno = pgTable('perfis_aluno', {
  id: uuid('id').defaultRandom().primaryKey(),
  nomeApelido: varchar('nome_apelido', { length: 60 }).notNull(),
  faixaEtaria: varchar('faixa_etaria', { length: 10 }).notNull(),
  avatarId: varchar('avatar_id', { length: 30 }).notNull().default('coruja'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).defaultNow().notNull()
});

export const vinculosAluno = pgTable(
  'vinculos_aluno',
  {
    educadorId: uuid('educador_id')
      .notNull()
      .references(() => educadores.id, { onDelete: 'cascade' }),
    alunoId: uuid('aluno_id')
      .notNull()
      .references(() => perfisAluno.id, { onDelete: 'cascade' }),
    papel: varchar('papel', { length: 30 }).notNull().default('mediador'),
    criadoEm: timestamp('criado_em', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [primaryKey({ columns: [table.educadorId, table.alunoId] })]
);

export const preferenciasSensoriais = pgTable('preferencias_sensoriais', {
  alunoId: uuid('aluno_id')
    .primaryKey()
    .references(() => perfisAluno.id, { onDelete: 'cascade' }),
  lowSensory: boolean('low_sensory').notNull().default(false),
  highContrast: boolean('high_contrast').notNull().default(false),
  openDyslexic: boolean('open_dyslexic').notNull().default(false),
  temaVisual: varchar('tema_visual', { length: 20 }).notNull().default('flat'),
  volEfeitos: integer('vol_efeitos').notNull().default(70),
  volMusica: integer('vol_musica').notNull().default(100),
  volVoz: integer('vol_voz').notNull().default(85),
  ttsAtivo: boolean('tts_ativo').notNull().default(false),
  enunciadoAbertoPorPadrao: boolean('enunciado_aberto_por_padrao').notNull().default(true),
  atualizadoEm: timestamp('atualizado_em', { withTimezone: true }).defaultNow().notNull()
});

export const configuracoesAtividade = pgTable(
  'configuracoes_atividade',
  {
    alunoId: uuid('aluno_id')
      .notNull()
      .references(() => perfisAluno.id, { onDelete: 'cascade' }),
    moduloId: varchar('modulo_id', { length: 50 }).notNull(),
    faseId: varchar('fase_id', { length: 60 }).notNull(),
    ritmo: varchar('ritmo', { length: 20 }).notNull().default('padrao'),
    parametros: jsonb('parametros').$type<Record<string, unknown>>().notNull().default({}),
    atualizadoEm: timestamp('atualizado_em', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [primaryKey({ columns: [table.alunoId, table.moduloId, table.faseId] })]
);

export const progressoAluno = pgTable(
  'progresso_aluno',
  {
    alunoId: uuid('aluno_id')
      .notNull()
      .references(() => perfisAluno.id, { onDelete: 'cascade' }),
    moduloId: varchar('modulo_id', { length: 50 }).notNull(),
    faseId: varchar('fase_id', { length: 60 }).notNull(),
    exemplosConcluidos: integer('exemplos_concluidos').notNull().default(0),
    concluido: boolean('concluido').notNull().default(false),
    atualizadoEm: timestamp('atualizado_em', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [primaryKey({ columns: [table.alunoId, table.moduloId, table.faseId] })]
);

export const resultadosAtividade = pgTable('resultados_atividade', {
  id: uuid('id').defaultRandom().primaryKey(),
  alunoId: uuid('aluno_id')
    .notNull()
    .references(() => perfisAluno.id, { onDelete: 'cascade' }),
  moduloId: varchar('modulo_id', { length: 50 }).notNull(),
  faseId: varchar('fase_id', { length: 60 }).notNull(),
  tentativas: integer('tentativas').notNull().default(1),
  tempoSegundos: integer('tempo_segundos').notNull().default(0),
  dicasUsadas: integer('dicas_usadas').notNull().default(0),
  concluido: boolean('concluido').notNull().default(false),
  detalhes: jsonb('detalhes').$type<Record<string, unknown>>().notNull().default({}),
  registradoEm: timestamp('registrado_em', { withTimezone: true }).defaultNow().notNull()
});

export const sessoesUso = pgTable('sessoes_uso', {
  id: uuid('id').defaultRandom().primaryKey(),
  alunoId: uuid('aluno_id')
    .notNull()
    .references(() => perfisAluno.id, { onDelete: 'cascade' }),
  iniciadaEm: timestamp('iniciada_em', { withTimezone: true }).defaultNow().notNull(),
  encerradaEm: timestamp('encerrada_em', { withTimezone: true })
});

export const sessoesAr = pgTable('sessoes_ar', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessaoUsoId: uuid('sessao_uso_id')
    .notNull()
    .references(() => sessoesUso.id, { onDelete: 'cascade' }),
  modoVisual: varchar('modo_visual', { length: 20 }).notNull(),
  fallbackAcionado: boolean('fallback_acionado').notNull().default(false),
  iniciadaEm: timestamp('iniciada_em', { withTimezone: true }).defaultNow().notNull(),
  encerradaEm: timestamp('encerrada_em', { withTimezone: true })
});

export const conquistas = pgTable('conquistas', {
  id: varchar('id', { length: 60 }).primaryKey(),
  titulo: varchar('titulo', { length: 80 }).notNull(),
  descricao: varchar('descricao', { length: 180 }).notNull()
});

export const conquistasAluno = pgTable(
  'conquistas_aluno',
  {
    alunoId: uuid('aluno_id')
      .notNull()
      .references(() => perfisAluno.id, { onDelete: 'cascade' }),
    conquistaId: varchar('conquista_id', { length: 60 })
      .notNull()
      .references(() => conquistas.id, { onDelete: 'cascade' }),
    desbloqueadaEm: timestamp('desbloqueada_em', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [primaryKey({ columns: [table.alunoId, table.conquistaId] })]
);
