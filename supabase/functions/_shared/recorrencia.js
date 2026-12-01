export function calcularProximaExecucao(data, periodicidade) {
  const value = new Date(`${data}T12:00:00Z`);
  const meses = periodicidade === 'mensal' ? 1 : periodicidade === 'trimestral' ? 3 : 12;
  value.setUTCMonth(value.getUTCMonth() + meses);
  return value.toISOString().slice(0, 10);
}
