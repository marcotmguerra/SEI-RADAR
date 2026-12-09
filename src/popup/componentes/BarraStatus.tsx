import React from 'react';
import { Sun, Target, Trash2 } from 'lucide-react';
import { descreverEscopoRadar } from '../../shared/radar';
import { formatarHora } from '../utils/datas';
import type { ConfiguracaoExtensao, StatusSessao } from '../../types';

interface BarraStatusProps {
  status: StatusSessao;
  ultimaVerificacao: string | null;
  config: ConfiguracaoExtensao | null;
  exibindoConfig: boolean;
  confirmandoLimpeza: boolean;
  resumoHoje: { novos: number; meus: number };
  onLimparProcessos: () => void;
  onAbrirConfig: () => void;
}

export const BarraStatus: React.FC<BarraStatusProps> = ({
  status,
  ultimaVerificacao,
  config,
  exibindoConfig,
  confirmandoLimpeza,
  resumoHoje,
  onLimparProcessos,
  onAbrirConfig,
}) => (
  <>
    {/* Barra de Status */}
    <div className="status-bar">
      <div className="status-badge">
        <span className={`status-text status-text--${status}`}>
          {status === 'conectado' && 'Conectado ao SEI'}
          {status === 'verificando' && 'Verificando processos...'}
          {status === 'desconectado' && 'Faça login no SEI'}
          {status === 'erro' && 'Erro de conexão'}
        </span>
      </div>
      <div className="status-info">
        {ultimaVerificacao ? `Atualizado: ${formatarHora(ultimaVerificacao)}` : 'Nunca verificado'}
      </div>
    </div>

    {/* Barra de Escopo do Radar */}
    {config && !exibindoConfig && (
      <div className="radar-scope-bar">
        <div className="radar-scope-info">
          <Target size={13} className="radar-icon" />
          <span className="radar-scope-label">Radar:</span>
          <span className="radar-scope-desc">{descreverEscopoRadar(config)}</span>
        </div>
        <div className="radar-scope-actions">
          <button
            className={`btn-clear-scope ${confirmandoLimpeza ? 'confirmando' : ''}`}
            onClick={onLimparProcessos}
            title="Remover todos os processos já sincronizados"
          >
            <Trash2 size={11} />
            {confirmandoLimpeza ? 'Confirmar?' : 'Limpar'}
          </button>
          <button
            className="btn-change-scope"
            onClick={onAbrirConfig}
            title="Alterar escopo do radar"
          >
            Alterar
          </button>
        </div>
      </div>
    )}

    {!exibindoConfig && (
      <div className="summary-bar">
        <Sun size={12} />
        <span>
          Hoje: <strong>{resumoHoje.novos}</strong> novo{resumoHoje.novos === 1 ? '' : 's'} processo
          {resumoHoje.novos === 1 ? '' : 's'} | <strong>{resumoHoje.meus}</strong> atribuído
          {resumoHoje.meus === 1 ? '' : 's'} a você
        </span>
      </div>
    )}
  </>
);
