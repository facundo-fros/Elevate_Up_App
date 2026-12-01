import {
  createInitialMockData,
  DEMO_USER_ID,
  type MockCanvas,
  type MockProfile,
  type MockProject,
  type MockPrompt,
  type MockPromptCategory,
  type MockStoreData,
  type MockTask,
} from '@/lib/mock-data'

const STORAGE_KEY = 'elevateup_demo_store_v2'

let memoryStore: MockStoreData | null = null

export function resetDemoStore(): MockStoreData {
  const fresh = createInitialMockData()
  saveStore(fresh)
  return fresh
}

function getStore(): MockStoreData {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as MockStoreData
        if (parsed && parsed.profile && Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
          memoryStore = parsed
          return parsed
        }
      }
    } catch {
      // Fall back to fresh mock store if storage is unavailable or corrupted
    }
  }

  if (!memoryStore) {
    memoryStore = createInitialMockData()
    saveStore(memoryStore)
  }

  return memoryStore
}

function saveStore(store: MockStoreData): void {
  memoryStore = store
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }
}

function getDemoUser(store: MockStoreData) {
  return {
    id: store.profile.id || DEMO_USER_ID,
    email: store.profile.email,
    user_metadata: {
      full_name: store.profile.full_name,
      avatar_url: store.profile.avatar_url,
    },
    app_metadata: { provider: 'email' },
    aud: 'authenticated',
    created_at: store.profile.created_at,
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function toTimestamp(val: unknown): number | null {
  if (typeof val !== 'string') return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T00:00:00`).getTime()
  }
  const parsed = Date.parse(val)
  return Number.isNaN(parsed) ? null : parsed
}

function toEndOfDayTimestamp(val: unknown): number | null {
  if (typeof val !== 'string') return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T23:59:59.999`).getTime()
  }
  const parsed = Date.parse(val)
  return Number.isNaN(parsed) ? null : parsed
}

type FilterPredicate = (row: Record<string, any>) => boolean

export interface QueryResult<T> {
  data: T
  error: { code?: string; message: string } | null
  count?: number
}

export interface TableRowMap {
  profiles: MockProfile
  projects: MockProject
  tasks: MockTask & { project: { id: string; name: string } }
  prompt_categories: MockPromptCategory
  prompts: MockPrompt & { category: MockPromptCategory[] }
  business_model_canvas: MockCanvas
}

function getTableRows(store: MockStoreData, table: string): Record<string, any>[] {
  switch (table) {
    case 'profiles':
      return [store.profile]
    case 'projects':
      return store.projects
    case 'tasks':
      return store.tasks
    case 'prompt_categories':
      return store.prompt_categories
    case 'prompts':
      return store.prompts
    case 'business_model_canvas':
      return store.business_model_canvas
    default:
      return []
  }
}

function setTableRows(store: MockStoreData, table: string, rows: Record<string, any>[]): void {
  switch (table) {
    case 'profiles':
      if (rows[0]) store.profile = rows[0] as MockStoreData['profile']
      break
    case 'projects':
      store.projects = rows as MockStoreData['projects']
      break
    case 'tasks':
      store.tasks = rows as MockStoreData['tasks']
      break
    case 'prompt_categories':
      store.prompt_categories = rows as MockStoreData['prompt_categories']
      break
    case 'prompts':
      store.prompts = rows as MockStoreData['prompts']
      break
    case 'business_model_canvas':
      store.business_model_canvas = rows as MockStoreData['business_model_canvas']
      break
  }
  saveStore(store)
}

function enrichRow(store: MockStoreData, table: string, row: Record<string, any>, selectClause: string): Record<string, any> {
  const cloned = { ...row }

  if (table === 'tasks' && selectClause.includes('project:project_id')) {
    const project = store.projects.find((p) => p.id === row.project_id)
    cloned.project = project ? { id: project.id, name: project.name } : { id: row.project_id, name: 'General' }
  }

  if (table === 'prompts' && selectClause.includes('category:category_id')) {
    const category = store.prompt_categories.find((c) => c.id === row.category_id)
    cloned.category = category ? [category] : []
  }

  return cloned
}

class MockSingleQueryBuilder<Row> implements PromiseLike<QueryResult<Row | null>> {
  constructor(private executor: () => QueryResult<Row | null>) {}

  then<TResult1 = QueryResult<Row | null>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<Row | null>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): PromiseLike<TResult1 | TResult2> {
    try {
      return Promise.resolve(this.executor()).then(onfulfilled, onrejected)
    } catch (error) {
      return Promise.reject(error).then(onfulfilled, onrejected)
    }
  }
}

class MockQueryBuilder<Row = Record<string, any>> implements PromiseLike<QueryResult<Row[]>> {
  private table: string
  private operation: 'select' | 'insert' | 'update' | 'delete' = 'select'
  private selectClause = '*'
  private wantCount = false
  private filters: FilterPredicate[] = []
  private orderBy: { column: string; ascending: boolean } | null = null
  private limitCount: number | null = null
  private payload: any = null

  constructor(table: string) {
    this.table = table
  }

  select(columns = '*', options?: { count?: 'exact' | 'planned' | 'estimated' }) {
    if (this.operation === 'select') {
      this.selectClause = columns
      this.wantCount = options?.count === 'exact'
    } else {
      this.selectClause = columns
    }
    return this
  }

  insert(values: Record<string, any> | Record<string, any>[]) {
    this.operation = 'insert'
    this.payload = Array.isArray(values) ? values : [values]
    return this
  }

  update(values: Record<string, any>) {
    this.operation = 'update'
    this.payload = values
    return this
  }

  delete() {
    this.operation = 'delete'
    return this
  }

  eq(column: string, value: any) {
    this.filters.push((row) => row[column] === value)
    return this
  }

  neq(column: string, value: any) {
    this.filters.push((row) => row[column] !== value)
    return this
  }

  in(column: string, values: any[]) {
    this.filters.push((row) => values.includes(row[column]))
    return this
  }

  ilike(column: string, pattern: string) {
    const needle = pattern.replace(/%/g, '').toLowerCase()
    this.filters.push((row) => String(row[column] ?? '').toLowerCase().includes(needle))
    return this
  }

  gte(column: string, value: any) {
    this.filters.push((row) => {
      const rowTs = toTimestamp(row[column])
      const boundTs = toTimestamp(value)
      if (rowTs !== null && boundTs !== null) {
        return rowTs >= boundTs
      }
      return row[column] >= value
    })
    return this
  }

  lte(column: string, value: any) {
    this.filters.push((row) => {
      const rowTs = toTimestamp(row[column])
      const boundTs = toEndOfDayTimestamp(value)
      if (rowTs !== null && boundTs !== null) {
        return rowTs <= boundTs
      }
      return row[column] <= value
    })
    return this
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = { column, ascending: options?.ascending ?? true }
    return this
  }

  limit(count: number) {
    this.limitCount = count
    return this
  }

  single(): MockSingleQueryBuilder<Row> {
    return new MockSingleQueryBuilder<Row>(() => {
      const res = this.execute()
      if (res.data.length === 0) {
        return {
          data: null,
          error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
        }
      }
      return { data: res.data[0], error: res.error }
    })
  }

  maybeSingle(): MockSingleQueryBuilder<Row> {
    return new MockSingleQueryBuilder<Row>(() => {
      const res = this.execute()
      return { data: res.data[0] ?? null, error: res.error }
    })
  }

  private execute(): QueryResult<Row[]> {
    const store = getStore()
    const rows = getTableRows(store, this.table)
    const nowIso = new Date().toISOString()

    if (this.operation === 'insert') {
      const prefix = this.table.slice(0, 4)
      const inserted = (this.payload as Record<string, any>[]).map((item) => ({
        id: item.id || generateId(prefix),
        created_at: item.created_at || nowIso,
        updated_at: item.updated_at || nowIso,
        user_id: item.user_id || store.profile.id,
        progress: this.table === 'tasks' && item.progress === undefined
          ? (item.status === 'done' ? 100 : item.status === 'in_progress' ? 50 : 0)
          : item.progress,
        due_date: item.due_date || (this.table === 'projects' ? nowIso : undefined),
        ...item,
      }))
      setTableRows(store, this.table, [...inserted, ...rows])
      const enriched = inserted.map((r) => enrichRow(store, this.table, r, this.selectClause)) as Row[]
      return { data: enriched, error: null }
    }

    if (this.operation === 'update') {
      const updatedRows: Record<string, any>[] = []
      const nextRows = rows.map((row) => {
        if (this.filters.every((fn) => fn(row))) {
          const updated = {
            ...row,
            ...this.payload,
            updated_at: nowIso,
          }
          updatedRows.push(updated)
          return updated
        }
        return row
      })
      setTableRows(store, this.table, nextRows)
      const enriched = updatedRows.map((r) => enrichRow(store, this.table, r, this.selectClause)) as Row[]
      return { data: enriched, error: null }
    }

    if (this.operation === 'delete') {
      const remaining = rows.filter((row) => !this.filters.every((fn) => fn(row)))
      setTableRows(store, this.table, remaining)
      if (this.table === 'projects') {
        const deletedIds = new Set(
          rows.filter((row) => this.filters.every((fn) => fn(row))).map((r) => r.id)
        )
        if (deletedIds.size > 0) {
          store.tasks = store.tasks.filter((t) => !deletedIds.has(t.project_id))
          store.business_model_canvas = store.business_model_canvas.filter((c) => !deletedIds.has(c.project_id))
          saveStore(store)
        }
      }
      return { data: [], error: null }
    }

    // SELECT
    let matched = rows.filter((row) => this.filters.every((fn) => fn(row)))
    const totalCount = matched.length

    if (this.orderBy) {
      const { column, ascending } = this.orderBy
      matched = [...matched].sort((a, b) => {
        const av = a[column] ?? ''
        const bv = b[column] ?? ''
        if (av < bv) return ascending ? -1 : 1
        if (av > bv) return ascending ? 1 : -1
        return 0
      })
    }

    if (this.limitCount !== null) {
      matched = matched.slice(0, this.limitCount)
    }

    const enriched = matched.map((r) => enrichRow(store, this.table, r, this.selectClause)) as Row[]

    return {
      data: enriched,
      error: null,
      ...(this.wantCount ? { count: totalCount } : {}),
    }
  }

  then<TResult1 = QueryResult<Row[]>, TResult2 = never>(
    onfulfilled?: ((value: QueryResult<Row[]>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): PromiseLike<TResult1 | TResult2> {
    try {
      const result = this.execute()
      return Promise.resolve(result).then(onfulfilled, onrejected)
    } catch (error) {
      return Promise.reject(error).then(onfulfilled, onrejected)
    }
  }
}

function fromTable<K extends keyof TableRowMap>(table: K): MockQueryBuilder<TableRowMap[K]>
function fromTable(table: string): MockQueryBuilder<Record<string, any>>
function fromTable(table: string): MockQueryBuilder<any> {
  return new MockQueryBuilder(table)
}

export const createClient = () => {
  return {
    auth: {
      async getUser() {
        const store = getStore()
        return { data: { user: getDemoUser(store) }, error: null }
      },
      async getSession() {
        const store = getStore()
        const user = getDemoUser(store)
        return {
          data: {
            session: {
              access_token: 'demo-access-token',
              token_type: 'bearer',
              user,
            },
          },
          error: null,
        }
      },
      async signInWithPassword({ email }: { email: string; password: string }) {
        const store = getStore()
        if (email) {
          store.profile.email = email
          saveStore(store)
        }
        const user = getDemoUser(store)
        return {
          data: {
            user,
            session: { access_token: 'demo-access-token', token_type: 'bearer', user },
          },
          error: null,
        }
      },
      async signUp({
        email,
        options,
      }: {
        email: string
        password: string
        options?: { data?: { full_name?: string }; emailRedirectTo?: string }
      }) {
        const store = getStore()
        store.profile = {
          ...store.profile,
          email,
          full_name: options?.data?.full_name || store.profile.full_name,
          updated_at: new Date().toISOString(),
        }
        saveStore(store)
        const user = getDemoUser(store)
        return { data: { user, session: { access_token: 'demo-access-token', user } }, error: null }
      },
      async signOut() {
        return { error: null }
      },
      async updateUser({ data }: { password?: string; data?: Record<string, any> }) {
        const store = getStore()
        if (data?.full_name) {
          store.profile.full_name = data.full_name
          saveStore(store)
        }
        return { data: { user: getDemoUser(store) }, error: null }
      },
      onAuthStateChange(callback: (event: string, session: any) => void) {
        const store = getStore()
        const user = getDemoUser(store)
        if (typeof window !== 'undefined') {
          setTimeout(() => callback('SIGNED_IN', { user }), 0)
        }
        return {
          data: {
            subscription: {
              unsubscribe: () => {},
            },
          },
        }
      },
    },
    from: fromTable,
    storage: {
      from(_bucket: string) {
        return {
          async upload(filePath: string, file: File) {
            const store = getStore()
            let dataUrl = ''
            if (typeof FileReader !== 'undefined') {
              dataUrl = await new Promise<string>((resolve) => {
                const reader = new FileReader()
                reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
                reader.onerror = () => resolve('')
                reader.readAsDataURL(file)
              })
            }
            store.avatars[filePath] = dataUrl
            saveStore(store)
            return { data: { path: filePath }, error: null }
          },
          getPublicUrl(filePath: string) {
            const store = getStore()
            return {
              data: {
                publicUrl: store.avatars[filePath] || '',
              },
            }
          },
        }
      },
    },
  }
}
