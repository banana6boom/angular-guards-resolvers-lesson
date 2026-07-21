// Цветные логи для демонстрации работы guards и resolvers на проекторе:
// бейдж с именем guard'а/резолвера (свой цвет фона на каждый тип) + текст события
type DemoLogKind = 'canActivate' | 'canActivateChild' | 'canDeactivate' | 'canMatch' | 'resolve';

const KIND_STYLES: Record<DemoLogKind, string> = {
  canActivate: 'background:#6366f1;color:#fff',
  canActivateChild: 'background:#8b5cf6;color:#fff',
  canDeactivate: 'background:#f59e0b;color:#0f172a',
  canMatch: 'background:#ec4899;color:#fff',
  resolve: 'background:#10b981;color:#0f172a',
};

export function demoLog(kind: DemoLogKind, name: string, ...details: unknown[]): void {
  console.log(
    `%c${name}`,
    `${KIND_STYLES[kind]};padding:2px 8px;border-radius:6px;font-weight:700`,
    ...details,
  );
}
