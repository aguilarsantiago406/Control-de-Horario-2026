# Skill: RPSoft Supabase Standards

Este skill define las convenciones para el diseño y manejo de la base de datos en Supabase.

## Convenciones de Naming
- **Tablas/Columnas**: Usar siempre `snake_case` (ej: `user_id`, `hora_inicio`).
- **Timestamps**: Todas las tablas deben incluir `created_at` y `updated_at` (cuando aplique).

## Seguridad y RLS
- **Políticas**: Se deben implementar Row Level Security (RLS) para todas las tablas.
- **Duenio**: Solo el usuario autenticado (`auth.uid()`) puede leer o escribir sus propios registros.

## Estructura de Datos
- Las llaves primarias deben ser `UUID`.
- Las relaciones deben usar `Foreign Keys` con integridad referencial.
- Evitar el uso de valores nulos donde sea posible; preferir valores por defecto.
