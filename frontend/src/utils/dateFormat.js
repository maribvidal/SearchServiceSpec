export function formatArgDate(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
  });
}