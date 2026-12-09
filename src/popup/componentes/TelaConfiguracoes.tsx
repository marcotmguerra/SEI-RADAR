import React from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ExternalLink,
  SlidersHorizontal,
  Tag,
  Target,
} from 'lucide-react';
import type { ConfiguracaoExtensao, EscopoRadar, RegraNotificacao } from '../../types';

interface TelaConfiguracoesProps {
  config: ConfiguracaoExtensao;
  todosMarcadores: string[];
  mensagemAviso: string | null;
  onVoltar: () => void;
  onAtualizarConfig: (config: ConfiguracaoExtensao) => void;
  onAlternarMarcadorRadar: (marcador: string) => void;
  onAlternarMarcadorNotificacao: (marcador: string) => void;
  onAbrirSei: () => void;
  onTestarNotificacao: () => void;
  onSalvarConfig: () => void;
}

export const TelaConfiguracoes: React.FC<TelaConfiguracoesProps> = ({
  config,
  todosMarcadores,
  mensagemAviso,
  onVoltar,
  onAtualizarConfig,
  onAlternarMarcadorRadar,
  onAlternarMarcadorNotificacao,
  onAbrirSei,
  onTestarNotificacao,
  onSalvarConfig,
}) => (
  <div className="settings-view">
    <button type="button" className="btn-voltar-inicio" onClick={onVoltar}>
      <ArrowLeft size={14} />
      Voltar para os processos
    </button>

    {/* Seção 1: Radar Pessoal */}
    <div className="settings-section">
      <div className="settings-section-title">
        <Target size={14} />
        <span>Radar Pessoal</span>
      </div>

      <div className="setting-group">
        <label className="setting-label">Escopo de Monitoramento</label>
        <select
          className="setting-select"
          value={config.escopoRadar || 'atribuidos'}
          onChange={(e) =>
            onAtualizarConfig({ ...config, escopoRadar: e.target.value as EscopoRadar })
          }
        >
          <option value="atribuidos">Apenas processos atribuídos a mim (Recomendada)</option>
          <option value="unidade">Todos os processos da unidade</option>
          <option value="marcadores">Apenas com etiquetas da unidade selecionadas</option>
        </select>
        <span className="setting-hint">
          Define quais processos são monitorados, armazenados e exibidos na extensão.
        </span>
      </div>

      {config.escopoRadar === 'atribuidos' && (
        <div className="setting-group">
          <label className="setting-label">Seu CPF no SEI</label>
          <input
            type="text"
            inputMode="numeric"
            className="setting-input"
            value={config.usuarioSigla}
            onChange={(e) =>
              onAtualizarConfig({
                ...config,
                usuarioSigla: e.target.value.replace(/\D/g, '').slice(0, 11),
              })
            }
            placeholder="Ex: 00652162614"
          />
          <span className="setting-hint">
            Apenas números. Se deixar em branco, tentará capturar automaticamente do SEI.
          </span>
        </div>
      )}

      {config.escopoRadar === 'marcadores' && (
        <div className="setting-group">
          <label className="setting-label">Etiquetas do Radar</label>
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
                const selecionado = (config.marcadoresRadar || []).some(
                  (x) => x.toLowerCase().trim() === m.toLowerCase().trim()
                );
                return (
                  <button
                    key={m}
                    type="button"
                    className={`marker-select-chip ${selecionado ? 'selected' : ''}`}
                    onClick={() => onAlternarMarcadorRadar(m)}
                  >
                    <Tag size={10} />
                    {m}
                    {selecionado && <Check size={10} style={{ marginLeft: 2 }} />}
                  </button>
                );
              })}
            </div>
          )}
          <span className="setting-hint">
            As etiquetas são obtidas diretamente do SEI (somente leitura).
          </span>
        </div>
      )}
    </div>

    {/* Seção 2: Notificações e Alertas */}
    <div className="settings-section">
      <div className="settings-section-title">
        <Bell size={14} />
        <span>Notificações e Alertas</span>
      </div>

      <div className="setting-group">
        <label className="setting-label">Regra de Notificações</label>
        <select
          className="setting-select"
          value={config.regraNotificacao}
          onChange={(e) =>
            onAtualizarConfig({
              ...config,
              regraNotificacao: e.target.value as RegraNotificacao,
            })
          }
        >
          <option value="todos">Todos os processos dentro do Radar</option>
          <option value="atribuidos">Apenas novos processos atribuídos a mim</option>
          <option value="atribuidos_e_marcadores">
            Atribuídos a mim OU com etiquetas específicas
          </option>
        </select>
      </div>

      {config.regraNotificacao === 'atribuidos_e_marcadores' && (
        <div className="setting-group">
          <label className="setting-label">Etiquetas para Notificar</label>
          <div className="markers-selection-wrap">
            {todosMarcadores.map((m) => {
              const selecionado = (config.marcadoresNotificacao || []).some(
                (x) => x.toLowerCase().trim() === m.toLowerCase().trim()
              );
              return (
                <button
                  key={m}
                  type="button"
                  className={`marker-select-chip ${selecionado ? 'selected' : ''}`}
                  onClick={() => onAlternarMarcadorNotificacao(m)}
                >
                  <Tag size={10} />
                  {m}
                  {selecionado && <Check size={10} style={{ marginLeft: 2 }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="setting-toggle-row">
        <div>
          <div className="setting-label">Notificações no Sistema</div>
          <div className="setting-toggle-desc">
            Avisar no canto da tela quando novos processos entrarem no Radar
          </div>
        </div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={config.notificacoesAtivas}
            onChange={(e) =>
              onAtualizarConfig({ ...config, notificacoesAtivas: e.target.checked })
            }
          />
          <span className="slider" />
        </label>
      </div>

      <div className="setting-toggle-row">
        <div>
          <div className="setting-label">Radar Sonoro</div>
          <div className="setting-toggle-desc">
            Emitir som discreto ao receber novidades no Radar
          </div>
        </div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={config.somAtivo}
            onChange={(e) => onAtualizarConfig({ ...config, somAtivo: e.target.checked })}
          />
          <span className="slider" />
        </label>
      </div>

      <div className="setting-toggle-row">
        <div>
          <div className="setting-label">Avisar quando a sessão do SEI cair</div>
          <div className="setting-toggle-desc">
            Desligado por padrão. O ícone da extensão já mostra <strong>OFF</strong> e o aviso
            aparece dentro do Radar quando você abre.
          </div>
        </div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={config.notificarDesconexao}
            onChange={(e) =>
              onAtualizarConfig({ ...config, notificarDesconexao: e.target.checked })
            }
          />
          <span className="slider" />
        </label>
      </div>

      <button className="btn-secondary" onClick={onTestarNotificacao}>
        <Bell size={14} />
        Testar Notificação de Exemplo
      </button>
    </div>

    {/* Seção 3: Conexão e Sincronização */}
    <div className="settings-section">
      <div className="settings-section-title">
        <SlidersHorizontal size={14} />
        <span>Conexão e Intervalo</span>
      </div>

      <div className="setting-group">
        <label className="setting-label">URL de Controle do SEI</label>
        <input
          type="text"
          className="setting-input"
          value={config.urlControle}
          onChange={(e) => onAtualizarConfig({ ...config, urlControle: e.target.value })}
          placeholder="https://www.sei.mg.gov.br/sei/controlador.php?acao=procedimento_controlar"
        />
        <span className="setting-hint">
          Você tem duas formas de manter o Radar sincronizado, e pode usar as duas: (1) deixe uma
          aba do SEI aberta em qualquer momento — a extensão lê os processos direto da tela, sem
          pedir nenhuma permissão extra; ou (2) ao clicar em &quot;Salvar&quot; aqui embaixo, o navegador
          vai pedir permissão de acesso apenas a este domínio do SEI (disponível para domínios
          .gov.br, .jus.br, .leg.br, .mp.br e .def.br), para a extensão também conseguir verificar
          novidades em segundo plano mesmo sem nenhuma aba aberta. Se você recusar essa
          permissão, ou seu domínio não estiver nessa lista, nada quebra — o Radar continua
          funcionando normalmente sempre que houver uma aba do SEI aberta.
        </span>
      </div>

      <div className="setting-group">
        <label className="setting-label">Intervalo de Verificação Automática</label>
        <select
          className="setting-select"
          value={config.intervaloMinutos}
          onChange={(e) =>
            onAtualizarConfig({ ...config, intervaloMinutos: Number(e.target.value) })
          }
        >
          <option value={1}>A cada 1 minuto</option>
          <option value={2}>A cada 2 minutos</option>
          <option value={5}>A cada 5 minutos (Recomendado)</option>
          <option value={10}>A cada 10 minutos</option>
          <option value={15}>A cada 15 minutos</option>
        </select>
      </div>
    </div>

    <button className="btn-primary-full" onClick={onSalvarConfig}>
      {mensagemAviso || 'Salvar Configurações'}
    </button>
  </div>
);
