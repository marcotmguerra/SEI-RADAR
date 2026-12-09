import type React from 'react';
import { useMemo, useState } from 'react';
import { andamentoEstaFresco } from '../../shared/storage';
import type { AndamentoProcesso, ProcessoSei, ResultadoBuscaAndamento } from '../../types';

interface UseAndamentosOpcoes {
  andamentos: Record<string, AndamentoProcesso>;
  setAndamentos: React.Dispatch<React.SetStateAction<Record<string, AndamentoProcesso>>>;
  processosFiltrados: ProcessoSei[];
  setMensagemAviso: (mensagem: string | null) => void;
  setSemPermissaoDeHost: (semPermissao: boolean) => void;
}

export const useAndamentos = ({
  andamentos,
  setAndamentos,
  processosFiltrados,
  setMensagemAviso,
  setSemPermissaoDeHost,
}: UseAndamentosOpcoes) => {
  const [andamentoExpandido, setAndamentoExpandido] = useState<string | null>(null);
  const [andamentosCarregando, setAndamentosCarregando] = useState<Set<string>>(new Set());
  const [progressoLote, setProgressoLote] = useState<{ feitos: number; total: number } | null>(null);

  /**
   * Solicita o andamento de uma lista de processos ao background e mescla o resultado.
   * Processos com andamento ainda fresco em cache são ignorados.
   */
  const solicitarAndamentos = async (alvos: ProcessoSei[], forcar = false) => {
    const pendentes = alvos.filter(
      (p) => forcar || !andamentoEstaFresco(andamentos[p.numero])
    );
    if (pendentes.length === 0) return;

    const numerosPendentes = new Set(pendentes.map((p) => p.numero));
    setAndamentosCarregando((atual) => new Set([...atual, ...numerosPendentes]));
    if (pendentes.length > 1) setProgressoLote({ feitos: 0, total: pendentes.length });

    try {
      // Enviado em blocos para que o progresso avance de verdade: a fila em si roda
      // do outro lado da mensagem, e só o retorno de cada bloco chega até aqui
      const TAMANHO_BLOCO = 5;
      let concluidos = 0;

      for (let i = 0; i < pendentes.length; i += TAMANHO_BLOCO) {
        const bloco = pendentes.slice(i, i + TAMANHO_BLOCO);

        const resposta: ResultadoBuscaAndamento | undefined = await chrome.runtime.sendMessage({
          tipo: 'BUSCAR_ANDAMENTO',
          processos: bloco.map((p) => ({ numero: p.numero, link: p.link })),
        });

        if (resposta?.andamentos?.length) {
          setAndamentos((atual) => {
            const novo = { ...atual };
            for (const andamento of resposta.andamentos) {
              novo[andamento.numero] = andamento;
            }
            return novo;
          });
        }

        if (resposta && !resposta.sucesso) {
          if (resposta.mensagem) setMensagemAviso(resposta.mensagem);
          setSemPermissaoDeHost(Boolean(resposta.semPermissao));
          // Sem permissão ou sessão caída, insistir nos blocos seguintes só repete o erro
          break;
        }

        concluidos += bloco.length;
        if (pendentes.length > 1) {
          setProgressoLote({ feitos: concluidos, total: pendentes.length });
        }
      }
    } catch (erro) {
      console.error('Erro ao buscar andamento:', erro);
      setMensagemAviso('Não foi possível consultar o andamento no SEI.');
    } finally {
      setAndamentosCarregando((atual) => {
        const novo = new Set(atual);
        for (const numero of numerosPendentes) novo.delete(numero);
        return novo;
      });
      setProgressoLote(null);
    }
  };

  const alternarAndamento = (processo: ProcessoSei) => {
    if (andamentoExpandido === processo.numero) {
      setAndamentoExpandido(null);
      return;
    }
    setAndamentoExpandido(processo.numero);
    solicitarAndamentos([processo]);
  };

  // Processos visíveis que ainda não têm andamento fresco em cache
  const pendentesDeAndamento = useMemo(
    () => processosFiltrados.filter((p) => !andamentoEstaFresco(andamentos[p.numero])),
    [processosFiltrados, andamentos]
  );

  return {
    andamentoExpandido,
    andamentosCarregando,
    progressoLote,
    pendentesDeAndamento,
    solicitarAndamentos,
    alternarAndamento,
  };
};
