import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { StatusSessao } from '../../types';

interface BannersConexaoProps {
  status: StatusSessao;
  exibindoConfig: boolean;
  semPermissaoDeHost: boolean;
  onAbrirSei: () => void;
  onVerificarAgora: () => void;
  onAbrirConfig: () => void;
}

export const BannersConexao: React.FC<BannersConexaoProps> = ({
  status,
  exibindoConfig,
  semPermissaoDeHost,
  onAbrirSei,
  onVerificarAgora,
  onAbrirConfig,
}) => {
  if (exibindoConfig) return null;

  return (
    <>
      {status === 'desconectado' && (
        <div className="connection-banner warning">
          <span className="banner-message">
            <AlertTriangle size={15} aria-hidden="true" />
            Sessão finalizada. Faça login para continuar recebendo notificações.
          </span>
          <button className="btn-banner-action" onClick={onAbrirSei}>
            Fazer Login
          </button>
        </div>
      )}

      {status === 'erro' && (
        <div className="connection-banner error">
          <span className="banner-message">
            <AlertTriangle size={15} aria-hidden="true" />
            SEI instável ou fora do ar. Tentando reconectar...
          </span>
          <button className="btn-banner-action" onClick={onVerificarAgora}>
            Reconectar
          </button>
        </div>
      )}

      {semPermissaoDeHost && (
        <div className="connection-banner warning">
          <span className="banner-message">
            <AlertTriangle size={15} aria-hidden="true" />
            Sem aba do SEI aberta e sem permissão para verificar em segundo plano.
          </span>
          <button className="btn-banner-action" onClick={onAbrirConfig}>
            Conceder Acesso
          </button>
        </div>
      )}
    </>
  );
};
