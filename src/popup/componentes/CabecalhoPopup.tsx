import React from 'react';
import { Bell, BellOff, ExternalLink, PanelRight, RefreshCw, Settings } from 'lucide-react';
import { suportaPainelLateral } from '../../shared/painel-lateral';
import type { ConfiguracaoExtensao } from '../../types';

interface CabecalhoPopupProps {
  config: ConfiguracaoExtensao | null;
  carregando: boolean;
  modoLateral: boolean;
  idJanelaAtual: number | null;
  exibindoConfig: boolean;
  onAbrirSei: () => void;
  onVerificarAgora: () => void;
  onAlternarSom: () => void;
  onAbrirNaLateral: () => void;
  onAlternarConfig: () => void;
}

export const CabecalhoPopup: React.FC<CabecalhoPopupProps> = ({
  config,
  carregando,
  modoLateral,
  idJanelaAtual,
  exibindoConfig,
  onAbrirSei,
  onVerificarAgora,
  onAlternarSom,
  onAbrirNaLateral,
  onAlternarConfig,
}) => (
  <header className="header">
    <div className="header-title-row">
      <span className="logo-badge">SEI!</span>
      <h1 className="title">Radar</h1>
    </div>

    <div className="header-actions">
      <button
        className="btn-open-sei"
        onClick={onAbrirSei}
        title="Abrir página de controle do SEI"
      >
        <ExternalLink size={13} />
        Abrir SEI
      </button>
      <button
        className="btn-icon"
        onClick={onVerificarAgora}
        disabled={carregando}
        title="Verificar agora"
        aria-label="Verificar processos agora"
      >
        <RefreshCw size={15} className={carregando ? 'spin' : ''} />
      </button>
      {config && (
        <button
          className={`btn-icon ${config.somAtivo ? 'active' : ''}`}
          onClick={onAlternarSom}
          title={config.somAtivo ? 'Desativar radar sonoro' : 'Ativar radar sonoro'}
          aria-label={config.somAtivo ? 'Desativar radar sonoro' : 'Ativar radar sonoro'}
          aria-pressed={config.somAtivo}
        >
          {config.somAtivo ? <Bell size={15} /> : <BellOff size={15} />}
        </button>
      )}
      {!modoLateral && suportaPainelLateral() && (
        <button
          className="btn-icon"
          onClick={onAbrirNaLateral}
          disabled={idJanelaAtual === null}
          title="Abrir na lateral"
          aria-label="Abrir extensão no painel lateral do navegador"
        >
          <PanelRight size={15} />
        </button>
      )}
      <button
        className={`btn-icon ${exibindoConfig ? 'active' : ''}`}
        onClick={onAlternarConfig}
        title="Configurações"
        aria-label="Abrir configurações"
      >
        <Settings size={15} />
      </button>
    </div>
  </header>
);
