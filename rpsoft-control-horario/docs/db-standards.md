# Estándares de Base de Datos - RPSoft

## Esquema SQL sugerido

Este documento detalla el esquema para el control horario.

### 5. SQL Listo para Ejecutar en Supabase

```sql
-- 1. Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Crear Enum para estados de jornada
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_jornada') THEN
        CREATE TYPE estado_jornada AS ENUM ('activa', 'pausada', 'finalizada');
    END IF;
END$$;

-- 3. Tabla de Jornadas
CREATE TABLE IF NOT EXISTS jornadas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  hora_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  hora_fin TIMESTAMPTZ,
  estado estado_jornada NOT NULL DEFAULT 'activa',
  duracion_minutos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabla de Pausas
CREATE TABLE IF NOT EXISTS pausas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  jornada_id UUID REFERENCES jornadas(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  hora_inicio_pausa TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  hora_fin_pausa TIMESTAMPTZ,
  motivo TEXT,
  duracion_minutos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Triggers para el campo updated_at
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_jornadas_updated_at ON jornadas;
CREATE TRIGGER tr_jornadas_updated_at
BEFORE UPDATE ON jornadas
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();

-- 6. Configurar RLS (Row Level Security)
ALTER TABLE jornadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pausas ENABLE ROW LEVEL SECURITY;

-- Políticas para Jornadas
DROP POLICY IF EXISTS "Users can only see their own jornadas" ON jornadas;
CREATE POLICY "Users can only see their own jornadas"
ON jornadas FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can only insert their own jornadas" ON jornadas;
CREATE POLICY "Users can only insert their own jornadas"
ON jornadas FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can only update their own jornadas" ON jornadas;
CREATE POLICY "Users can only update their own jornadas"
ON jornadas FOR UPDATE
USING (auth.uid() = user_id);

-- Políticas para Pausas
DROP POLICY IF EXISTS "Users can only see their own pausas" ON pausas;
CREATE POLICY "Users can only see their own pausas"
ON pausas FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can only insert their own pausas" ON pausas;
CREATE POLICY "Users can only insert their own pausas"
ON pausas FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can only update their own pausas" ON pausas;
CREATE POLICY "Users can only update their own pausas"
ON pausas FOR UPDATE
USING (auth.uid() = user_id);
```

## Convenciones
- Uso de `snake_case`.
- Timestamps obligatorios.
- Seguridad vía RLS vinculada a `auth.uid()`.
