import {
  pgTable,
  text,
  timestamp,
  integer,
  uuid,
  jsonb,
  uniqueIndex,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';

/** App users (Auth.js compatible + role) */
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  image: text('image'),
  passwordHash: text('password_hash'),
  role: text('role').notNull().default('user'),
  language: text('language'),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
});

export const accounts = pgTable(
  'accounts',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.provider, t.providerAccountId] }),
  })
);

export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.identifier, t.token] }),
  })
);

export const creditWallets = pgTable('credit_wallets', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  balance: integer('balance').notNull().default(0),
  updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
});

export const creditTransactions = pgTable(
  'credit_transactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    amount: integer('amount').notNull(),
    reason: text('reason').notNull(),
    stripeSessionId: text('stripe_session_id'),
    stripePaymentIntentId: text('stripe_payment_intent_id'),
    generationId: uuid('generation_id'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    userCreatedIdx: index('credit_tx_user_created_idx').on(t.userId, t.createdAt),
    stripeSessionUniq: uniqueIndex('credit_tx_stripe_session_uniq').on(t.stripeSessionId),
  })
);

export const generations = pgTable(
  'generations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    model: text('model').notNull(),
    modality: text('modality').notNull().default('image'),
    prompt: text('prompt'),
    params: jsonb('params'),
    status: text('status').notNull().default('pending'),
    costCredits: integer('cost_credits').notNull().default(0),
    heldCredits: integer('held_credits').notNull().default(0),
    muapiRequestId: text('muapi_request_id'),
    /** Set when the generation was started through the MCP gateway (spend caps are per grant) */
    apiTokenId: uuid('api_token_id'),
    resultUrls: jsonb('result_urls'),
    errorMessage: text('error_message'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { mode: 'date' }),
  },
  (t) => ({
    userCreatedIdx: index('generations_user_created_idx').on(t.userId, t.createdAt),
    muapiReqIdx: index('generations_muapi_req_idx').on(t.muapiRequestId),
  })
);

/** FilmCraft handoff projects (beta) */
export const editorProjects = pgTable(
  'editor_projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    status: text('status').notNull().default('draft'),
    filmcraftRef: text('filmcraft_ref'),
    packagePath: text('package_path'),
    exportUrl: text('export_url'),
    exportError: text('export_error'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    userCreatedIdx: index('editor_projects_user_created_idx').on(t.userId, t.createdAt),
  })
);

export const editorAssets = pgTable(
  'editor_assets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => editorProjects.id, { onDelete: 'cascade' }),
    generationId: uuid('generation_id').references(() => generations.id, {
      onDelete: 'set null',
    }),
    kind: text('kind').notNull().default('video'),
    sourceUrl: text('source_url').notNull(),
    localName: text('local_name').notNull(),
    durationMs: integer('duration_ms'),
    sortOrder: integer('sort_order').notNull().default(0),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    projectOrderIdx: index('editor_assets_project_order_idx').on(t.projectId, t.sortOrder),
  })
);

/** Motion & VFX handoff projects (EffectCraft download package — beta) */
export const motionProjects = pgTable(
  'motion_projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    nagaProjectId: uuid('naga_project_id').notNull(),
    editorProjectId: uuid('editor_project_id').references(() => editorProjects.id, {
      onDelete: 'set null',
    }),
    sourceAssetId: uuid('source_asset_id').references(() => editorAssets.id, {
      onDelete: 'set null',
    }),
    sourceTimelineClipId: text('source_timeline_clip_id'),
    sourceGenerationId: uuid('source_generation_id').references(() => generations.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    status: text('status').notNull().default('draft'),
    effectcraftProjectRef: text('effectcraft_project_ref'),
    packagePath: text('package_path'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    userCreatedIdx: index('motion_projects_user_created_idx').on(t.userId, t.createdAt),
  })
);

export const motionOutputs = pgTable(
  'motion_outputs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    motionProjectId: uuid('motion_project_id')
      .notNull()
      .references(() => motionProjects.id, { onDelete: 'cascade' }),
    assetId: uuid('asset_id').references(() => editorAssets.id, { onDelete: 'set null' }),
    filename: text('filename').notNull(),
    storageKey: text('storage_key'),
    sourceUrl: text('source_url'),
    format: text('format').notNull().default('mp4'),
    hasAlpha: integer('has_alpha').notNull().default(0),
    durationMs: integer('duration_ms'),
    width: integer('width'),
    height: integer('height'),
    fps: integer('fps'),
    status: text('status').notNull().default('uploaded'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    projectCreatedIdx: index('motion_outputs_project_created_idx').on(
      t.motionProjectId,
      t.createdAt
    ),
  })
);

/** MCP / OAuth: dynamically registered clients (e.g. Claude) */
export const oauthClients = pgTable('oauth_clients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  redirectUris: jsonb('redirect_uris').notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
});

/** Single-use authorization codes (stored hashed, 5 minute lifetime) */
export const oauthCodes = pgTable('oauth_codes', {
  codeHash: text('code_hash').primaryKey(),
  clientId: uuid('client_id').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  redirectUri: text('redirect_uri').notNull(),
  codeChallenge: text('code_challenge').notNull(),
  dailyCapCredits: integer('daily_cap_credits').notNull().default(100),
  expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
  usedAt: timestamp('used_at', { mode: 'date' }),
});

/** One row per user grant. Only SHA-256 hashes of the tokens are stored. */
export const apiTokens = pgTable(
  'api_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    clientId: uuid('client_id').notNull(),
    label: text('label'),
    accessHash: text('access_hash').notNull().unique(),
    refreshHash: text('refresh_hash').notNull().unique(),
    accessExpiresAt: timestamp('access_expires_at', { mode: 'date' }).notNull(),
    refreshExpiresAt: timestamp('refresh_expires_at', { mode: 'date' }).notNull(),
    dailyCapCredits: integer('daily_cap_credits').notNull().default(100),
    revokedAt: timestamp('revoked_at', { mode: 'date' }),
    lastUsedAt: timestamp('last_used_at', { mode: 'date' }),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({ userIdx: index('api_tokens_user_idx').on(t.userId) })
);

/** Style Studio: saved editing-style rules */
export const styleCards = pgTable(
  'style_cards',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    card: jsonb('card').notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().defaultNow(),
  },
  (t) => ({
    userUpdatedIdx: index('style_cards_user_updated_idx').on(t.userId, t.updatedAt),
  })
);
