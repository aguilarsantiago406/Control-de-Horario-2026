# Skill: RPSoft UI Standards

Este skill define las reglas estrictas para el desarrollo del frontend en RPSoft.

## Reglas de React / TypeScript
- **Naming**: Los componentes deben usar PascalCase (ej: `DashboardCard.tsx`).
- **Hooks**: Preferir el uso de hooks personalizados para lógica de estado compleja.
- **Tipado**: Todo prop, estado y retorno de función debe estar fuertemente tipado. Prohibido el uso de `any`.

## Reglas de Tailwind CSS
- **Layout**: Usar un diseño de Dashboard corporativo (Sidebar + Topbar + Content).
- **Colores**: Usar la paleta de tonos azules corporativos.
  - Primario: `text-rpsoft-700`, `bg-rpsoft-600`.
  - Fondo: `bg-slate-50`.
- **Accesibilidad**: Todos los botones e inputs deben tener etiquetas `aria-label` o `id` únicos.

## Estándares de Diseño
- Usar micro-animaciones para transiciones de estado (ej: `animate-fade-in`).
- Los estados de carga deben mostrar un `LoadingSpinner`.
- Las notificaciones deben usar `react-hot-toast`.
