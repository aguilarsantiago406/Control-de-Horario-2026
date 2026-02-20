export const MCP_CONFIG_EJEMPLO = {
  mcpServers: {
    supabase: {
      command: 'npx',
      args: ['-y', '@supabase/mcp-server-supabase@latest'],
      env: {
        SUPABASE_URL: '<TU_SUPABASE_URL>',
        SUPABASE_SERVICE_ROLE_KEY: '<TU_SERVICE_ROLE_KEY>',
      },
    },
  },
}

export const MCP_TOOLS_DISPONIBLES = [
  'supabase_query',
  'supabase_insert',
  'supabase_update',
  'supabase_delete',
  'supabase_list_tables',
  'supabase_get_schema',
  'supabase_run_migration',
] as const