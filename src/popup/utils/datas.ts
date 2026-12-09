export const formatarHora = (dataIso: string): string => {
  try {
    const data = new Date(dataIso);
    const agora = new Date();
    const diferencaMinutos = Math.floor((agora.getTime() - data.getTime()) / (1000 * 60));

    if (diferencaMinutos < 1) return 'Agora mesmo';
    if (diferencaMinutos < 60) return `Há ${diferencaMinutos} min`;

    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Recente';
  }
};

/** Formata "20/08/2026 14:32" a partir de uma data ISO do andamento */
export const formatarDataHora = (dataIso: string | null): string => {
  if (!dataIso) return '—';
  try {
    return new Date(dataIso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

const ehMesmoDiaCalendario = (dataIso: string, referencia: Date): boolean => {
  try {
    const data = new Date(dataIso);
    return (
      data.getFullYear() === referencia.getFullYear() &&
      data.getMonth() === referencia.getMonth() &&
      data.getDate() === referencia.getDate()
    );
  } catch {
    return false;
  }
};

export const ehHoje = (dataIso: string): boolean => ehMesmoDiaCalendario(dataIso, new Date());

export const ehOntem = (dataIso: string): boolean => {
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  return ehMesmoDiaCalendario(dataIso, ontem);
};
