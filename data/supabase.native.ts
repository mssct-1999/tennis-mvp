import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};
const supabaseUrl =
  extra.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey =
  extra.supabaseAnonKey ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

type QueryFilters = {
  select?: string;
  limit?: number;
  eq?: Record<string, string>;
  ilike?: Record<string, string>;
};

type QueryState = {
  table: string;
  method: 'GET' | 'POST' | 'PATCH';
  select?: string;
  limit?: number;
  eq: Record<string, string>;
  ilike: Record<string, string>;
  body?: unknown;
  preferRepresentation?: boolean;
  single?: boolean;
  maybeSingle?: boolean;
};

const buildQuery = ({ select, limit, eq, ilike }: QueryFilters) => {
  const params = new URLSearchParams();
  params.set('select', select ?? '*');
  if (typeof limit === 'number') params.set('limit', String(limit));
  if (eq) {
    Object.entries(eq).forEach(([key, value]) => {
      params.set(key, `eq.${value}`);
    });
  }
  if (ilike) {
    Object.entries(ilike).forEach(([key, value]) => {
      params.set(key, `ilike.${value}`);
    });
  }
  return params.toString();
};

const request = async (state: QueryState) => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return { data: null, error: { message: 'Missing Supabase config.' } };
  }

  const query = buildQuery({
    select: state.select,
    limit: state.limit,
    eq: state.eq,
    ilike: state.ilike,
  });

  const url = `${supabaseUrl}/rest/v1/${state.table}?${query}`;

  const headers: Record<string, string> = {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
    'Content-Type': 'application/json',
  };

  if (state.preferRepresentation) {
    headers.Prefer = 'return=representation';
  }

  const response = await fetch(url, {
    method: state.method,
    headers,
    body: state.body ? JSON.stringify(state.body) : undefined,
  });

  const text = await response.text();
  const json = text ? JSON.parse(text) : null;

  if (!response.ok) {
    return { data: null, error: { message: json?.message || response.statusText } };
  }

  if (state.single) {
    const item = Array.isArray(json) ? json[0] : json;
    if (!item) {
      return { data: null, error: { message: 'No rows returned' } };
    }
    return { data: item, error: null };
  }

  if (state.maybeSingle) {
    const item = Array.isArray(json) ? json[0] ?? null : json;
    return { data: item, error: null };
  }

  return { data: json, error: null };
};

class QueryBuilder {
  private state: QueryState;

  constructor(table: string) {
    this.state = {
      table,
      method: 'GET',
      eq: {},
      ilike: {},
    };
  }

  select(columns = '*') {
    this.state.select = columns;
    if (this.state.method !== 'GET') {
      this.state.preferRepresentation = true;
    }
    return this;
  }

  insert(values: unknown) {
    this.state.method = 'POST';
    this.state.body = values;
    return this;
  }

  update(values: unknown) {
    this.state.method = 'PATCH';
    this.state.body = values;
    return this;
  }

  eq(column: string, value: string) {
    this.state.eq[column] = value;
    return this;
  }

  ilike(column: string, value: string) {
    this.state.ilike[column] = value;
    return this;
  }

  limit(value: number) {
    this.state.limit = value;
    return this;
  }

  maybeSingle() {
    this.state.maybeSingle = true;
    this.state.limit = 1;
    return request(this.state);
  }

  single() {
    this.state.single = true;
    this.state.limit = 1;
    return request(this.state);
  }

  then(resolve: (value: any) => any, reject?: (reason: any) => any) {
    return request(this.state).then(resolve, reject);
  }

  selectReturn() {
    this.state.preferRepresentation = true;
    return this;
  }
}

export const supabase = hasSupabaseConfig
  ? {
      from: (table: string) => new QueryBuilder(table),
    }
  : null;
