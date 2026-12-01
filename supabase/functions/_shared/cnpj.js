export function normalizarCNPJ(valor = '') {
  return String(valor).replace(/\D/g, '');
}

export function validarCNPJ(valor) {
  const cnpj = normalizarCNPJ(valor);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;
  const calcularDigito = (base) => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = base.split('').reduce((total, digito, indice) => total + Number(digito) * pesos[indice], 0);
    const resto = soma % 11;
    return String(resto < 2 ? 0 : 11 - resto);
  };
  const base = cnpj.slice(0, 12);
  const primeiro = calcularDigito(base);
  return cnpj.slice(12) === primeiro + calcularDigito(base + primeiro);
}
