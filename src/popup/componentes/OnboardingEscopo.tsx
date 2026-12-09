import React from 'react';
import { ArrowRight, Check, ExternalLink, Inbox, ShieldCheck, Tag, User } from 'lucide-react';
import type { EscopoRadar } from '../../types';

interface OnboardingEscopoProps {
  escopo: EscopoRadar;
  onChangeEscopo: (escopo: EscopoRadar) => void;
  cpf: string;
  onChangeCpf: (cpf: string) => void;
  todosMarcadores: string[];
  marcadoresSelecionados: string[];
  onAlternarMarcador: (marcador: string) => void;
  onAbrirSei: () => void;
  previaEscopo: string;
  carregando: boolean;
  onAtivarRadar: () => void;
  onConfigurarDepois: () => void;
}

export const OnboardingEscopo: React.FC<OnboardingEscopoProps> = ({
  escopo,
  onChangeEscopo,
  cpf,
  onChangeCpf,
  todosMarcadores,
  marcadoresSelecionados,
  onAlternarMarcador,
  onAbrirSei,
  previaEscopo,
  carregando,
  onAtivarRadar,
  onConfigurarDepois,
}) => {
  const onboardingSemEtiquetas = escopo === 'marcadores' && marcadoresSelecionados.length === 0;

  return (
    <div className="popup-container onboarding-container">
      <header className="onboarding-header">
        <div className="header-title-row">
          <span className="logo-badge">SEI!</span>
          <h1 className="title">Configure seu Radar</h1>
        </div>
        <p className="onboarding-subtitle">
          Escolha o que você quer acompanhar — leva 10 segundos.
        </p>
      </header>

      <div className="onboarding-content">
        <div className="scope-selection-list" role="radiogroup" aria-label="Escopo do Radar">
          {/* Opção 1: Atribuídos a mim (Recomendada) */}
          <label className={`scope-card ${escopo === 'atribuidos' ? 'active' : ''}`}>
            <input
              type="radio"
              name="onboarding-escopo"
              className="scope-card-input"
              checked={escopo === 'atribuidos'}
              onChange={() => onChangeEscopo('atribuidos')}
            />
            <div className="scope-card-header">
              <span className="scope-card-icon">
                <User size={16} />
              </span>
              <div className="scope-card-info">
                <div className="scope-card-title-row">
                  <span className="scope-title">Processos atribuídos a mim</span>
                  <span className="badge-recommendation">Recomendada</span>
                </div>
                <p className="scope-desc">
                  Acompanhe somente os processos que estão sob sua responsabilidade direta.
                </p>
              </div>
              <div className="scope-card-radio">
                <div className={`radio-dot ${escopo === 'atribuidos' ? 'checked' : ''}`} />
              </div>
            </div>

            {escopo === 'atribuidos' && (
              <div className="scope-card-expanded" onClick={(e) => e.stopPropagation()}>
                <span className="scope-input-label">Seu CPF (apenas números)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="setting-input"
                  placeholder="Ex: 00652162614"
                  value={cpf}
                  onChange={(e) => onChangeCpf(e.target.value.replace(/\D/g, '').slice(0, 11))}
                />
                <span className="setting-hint">
                  Usado para reconhecer seus processos. Se não souber agora, o SEI identificará
                  automaticamente ao abrir.
                </span>
              </div>
            )}
          </label>

          {/* Opção 2: Todos os processos da unidade */}
          <label className={`scope-card ${escopo === 'unidade' ? 'active' : ''}`}>
            <input
              type="radio"
              name="onboarding-escopo"
              className="scope-card-input"
              checked={escopo === 'unidade'}
              onChange={() => onChangeEscopo('unidade')}
            />
            <div className="scope-card-header">
              <span className="scope-card-icon">
                <Inbox size={16} />
              </span>
              <div className="scope-card-info">
                <span className="scope-title">Todos os processos da unidade</span>
                <p className="scope-desc">
                  Monitore toda a caixa de entrada da unidade, recebendo visibilidade completa.
                </p>
              </div>
              <div className="scope-card-radio">
                <div className={`radio-dot ${escopo === 'unidade' ? 'checked' : ''}`} />
              </div>
            </div>
          </label>

          {/* Opção 3: Com etiquetas da unidade */}
          <label className={`scope-card ${escopo === 'marcadores' ? 'active' : ''}`}>
            <input
              type="radio"
              name="onboarding-escopo"
              className="scope-card-input"
              checked={escopo === 'marcadores'}
              onChange={() => onChangeEscopo('marcadores')}
            />
            <div className="scope-card-header">
              <span className="scope-card-icon">
                <Tag size={16} />
              </span>
              <div className="scope-card-info">
                <span className="scope-title">Processos com etiquetas da unidade</span>
                <p className="scope-desc">
                  Filtre apenas os processos que contenham etiquetas de seu interesse.
                </p>
              </div>
              <div className="scope-card-radio">
                <div className={`radio-dot ${escopo === 'marcadores' ? 'checked' : ''}`} />
              </div>
            </div>

            {escopo === 'marcadores' && (
              <div className="scope-card-expanded" onClick={(e) => e.stopPropagation()}>
                <span className="scope-input-label">Selecione as etiquetas da sua unidade:</span>
                {todosMarcadores.length === 0 ? (
                  <div className="empty-markers-tip">
                    <p>Nenhuma etiqueta foi extraída do SEI ainda.</p>
                    <button type="button" className="btn-open-sei-inline" onClick={onAbrirSei}>
                      <ExternalLink size={12} />
                      Abrir SEI para carregar etiquetas
                    </button>
                  </div>
                ) : (
                  <div className="markers-selection-wrap">
                    {todosMarcadores.map((m) => {
                      const selecionado = marcadoresSelecionados.some(
                        (x) => x.toLowerCase().trim() === m.toLowerCase().trim()
                      );
                      return (
                        <button
                          key={m}
                          type="button"
                          className={`marker-select-chip ${selecionado ? 'selected' : ''}`}
                          onClick={() => onAlternarMarcador(m)}
                        >
                          <Tag size={10} />
                          {m}
                          {selecionado && <Check size={10} style={{ marginLeft: 2 }} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </label>
        </div>
      </div>

      <footer className="onboarding-footer">
        <p className="onboarding-preview">
          Você vai acompanhar: <strong>{previaEscopo}</strong>
        </p>

        <button
          className="btn-primary-full btn-cta"
          onClick={onAtivarRadar}
          disabled={carregando || onboardingSemEtiquetas}
          title={onboardingSemEtiquetas ? 'Selecione ao menos uma etiqueta' : undefined}
        >
          Ativar radar
          <ArrowRight size={14} />
        </button>

        <button
          type="button"
          className="btn-skip-onboarding"
          onClick={onConfigurarDepois}
          disabled={carregando}
        >
          Configurar depois
        </button>

        <p className="onboarding-passo">Passo 2 de 2</p>

        <p className="onboarding-privacy-note">
          <ShieldCheck size={13} />
          Tudo fica no seu navegador. Nada é alterado no SEI para outras pessoas.
        </p>
      </footer>
    </div>
  );
};
