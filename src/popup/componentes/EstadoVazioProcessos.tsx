import React from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import type { ConfiguracaoExtensao, FiltroTipo } from '../../types';

interface EstadoVazioProcessosProps {
  semProcessosSalvos: boolean;
  config: ConfiguracaoExtensao | null;
  filtroTipo: FiltroTipo;
  carregando: boolean;
  onVerificarAgora: () => void;
  onAcompanharTodosUnidade: () => void;
}

export const EstadoVazioProcessos: React.FC<EstadoVazioProcessosProps> = ({
  semProcessosSalvos,
  config,
  filtroTipo,
  carregando,
  onVerificarAgora,
  onAcompanharTodosUnidade,
}) => (
  <div className="empty-state">
    {semProcessosSalvos ? (
      <>
        <FileText size={36} color="var(--cor-texto-fraco)" />
        <p>Nenhum processo no seu Radar</p>
        <span>
          {config?.escopoRadar === 'atribuidos'
            ? 'Não há processos atribuídos ao seu CPF no momento.'
            : config?.escopoRadar === 'marcadores'
            ? 'Não há processos com as etiquetas selecionadas.'
            : 'Sincronize para trazer os processos do SEI para o Radar.'}
        </span>
        <button
          type="button"
          className="btn-sync-inicial"
          onClick={onVerificarAgora}
          disabled={carregando}
        >
          <RefreshCw size={14} className={carregando ? 'spin' : ''} />
          {carregando ? 'Sincronizando...' : 'Sincronizar'}
        </button>
      </>
    ) : (
      <>
        <FileText size={36} color="var(--cor-texto-fraco)" />
        <p>Nenhum processo encontrado</p>
        <span>
          {filtroTipo === 'meus' && !config?.usuarioSigla
            ? 'Configure seu CPF nas opções para ver os processos atribuídos a você.'
            : (filtroTipo === 'sem_atribuicao' || filtroTipo === 'outros') &&
                config?.escopoRadar === 'atribuidos'
              ? 'Seu Radar está limitado aos processos atribuídos a você, então nada aparece aqui. Mude o escopo para "Todos da unidade" para acompanhar a distribuição.'
              : filtroTipo === 'sem_atribuicao'
                ? 'Nenhum processo sem atribuição no momento.'
                : filtroTipo === 'outros'
                  ? 'Nenhum processo atribuído a outra pessoa no momento.'
                  : filtroTipo === 'com_prazo'
                    ? 'Nenhum processo com prazo (retorno programado) no momento.'
                    : 'Tente alterar os filtros ou termos da busca.'}
        </span>
        {(filtroTipo === 'sem_atribuicao' || filtroTipo === 'outros') &&
          config?.escopoRadar === 'atribuidos' && (
            <button
              type="button"
              className="btn-sync-inicial"
              onClick={onAcompanharTodosUnidade}
            >
              Acompanhar todos da unidade
            </button>
          )}
      </>
    )}
  </div>
);
