export interface DependencyConfiguration {
  supabase: boolean;
  stripe: boolean;
  resend: boolean;
}

export function evaluateReadiness(database: boolean, configuration: DependencyConfiguration) {
  const api = database && configuration.supabase;
  const production = api && configuration.stripe && configuration.resend;
  return { api, production };
}
