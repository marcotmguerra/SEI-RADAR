import React from 'react';
import { CheckCheck, History, Search } from 'lucide-react';
import type { FiltroTipo, PeriodoFiltro } from '../../types';

interface BarraFiltrosProps {
  termoBusca: string;
  onChangeTermoBusca: (termo: string) => void;
  filtroTipo: FiltroTipo;
  onChangeFiltroTipo: (filtro: FiltroTipo) => void;
  periodoFiltro: PeriodoFiltro;
  onChangePeriodoFiltro: (periodo: PeriodoFiltro) => void;
  marcadorFiltro: string | null;
  onChangeMarcadorFiltro: (marcador: string | null) => void;
  todosMarcadores: string[];
  totalProcessos: number;
  totalMeus: number;
  totalNaoLidos: number;
  totalSemAtribuicao: number;
  totalDeOutros: number;
  totalComPrazo: number;
  totalFiltrados: number;
  pendentesDeAndamentoCount: number;
  progressoLote: { feitos: number; total: number } | null;
  onDetalharAndamentos: () => void;
  onMarcarTodosLidos: () => void;
}

export const BarraFiltros: React.FC<BarraFiltrosProps> = ({
  termoBusca,
  onChangeTermoBusca,
  filtroTipo,
  onChangeFiltroTipo,
  periodoFiltro,
  onChangePeriodoFiltro,
  marcadorFiltro,
  onChangeMarcadorFiltro,
  todosMarcadores,
  totalProcessos,
  totalMeus,
  totalNaoLidos,
  totalSemAtribuicao,
  totalDeOutros,
  totalComPrazo,
  totalFiltrados,
  pendentesDeAndamentoCount,
  progressoLote,
  onDetalharAndamentos,
  onMarcarTodosLidos,
}) => (
  <div className="search-section">
    <div className="search-input-wrap">
      <Search size={14} />
      <input
        type="text"
        className="search-input"
        placeholder="Buscar no Radar por número, assunto, marcador..."
        value={termoBusca}
        onChange={(e) => onChangeTermoBusca(e.target.value)}
      />
    </div>

    {/* Situação continua em pills: é o filtro de triagem, usado o tempo todo,
        e as contagens precisam ficar à vista */}
    <div className="filter-pills" role="group" aria-label="Situação">
      {(
        [
          { valor: 'todos', rotulo: 'Todos', total: totalProcessos, dica: '' },
          { valor: 'meus', rotulo: 'A mim', total: totalMeus, dica: 'Atribuídos a mim' },
          { valor: 'nao_lidos', rotulo: 'Novos', total: totalNaoLidos, dica: 'Ainda não lidos' },
          {
            valor: 'sem_atribuicao',
            rotulo: 'S/ atrib.',
            total: totalSemAtribuicao,
            dica: 'Processos que ainda não foram distribuídos a ninguém',
          },
          {
            valor: 'outros',
            rotulo: 'Atribuídos',
            total: totalDeOutros,
            dica: 'Processos atribuídos a outra pessoa',
          },
          {
            valor: 'com_prazo',
            rotulo: 'Com prazo',
            total: totalComPrazo,
            dica: 'Processos com retorno programado',
          },
        ] as { valor: FiltroTipo; rotulo: string; total: number; dica: string }[]
      ).map(({ valor, rotulo, total, dica }) => (
        <button
          key={valor}
          className={`filter-pill ${filtroTipo === valor ? 'active' : ''}`}
          onClick={() => onChangeFiltroTipo(valor)}
          title={dica || rotulo}
          aria-pressed={filtroTipo === valor}
        >
          {rotulo} <span className="pill-count">{total}</span>
        </button>
      ))}
    </div>

    <div className="filters-controls">
      <select
        className="filter-select"
        value={periodoFiltro}
        onChange={(e) => onChangePeriodoFiltro(e.target.value as PeriodoFiltro)}
        aria-label="Período"
      >
        <option value="todos">Período: todos</option>
        <option value="hoje">Hoje</option>
        <option value="ontem">Ontem</option>
      </select>

      {todosMarcadores.length > 0 && (
        <select
          className="filter-select"
          value={marcadorFiltro ?? ''}
          onChange={(e) => onChangeMarcadorFiltro(e.target.value || null)}
          aria-label="Etiqueta"
        >
          <option value="">Todas as etiquetas</option>
          {todosMarcadores.map((marcador) => (
            <option key={marcador} value={marcador}>
              {marcador}
            </option>
          ))}
        </select>
      )}

      <div className="filters-actions">
        {totalFiltrados > 0 && (
          <button
            className="btn-icon-acao"
            onClick={onDetalharAndamentos}
            disabled={progressoLote !== null || pendentesDeAndamentoCount === 0}
            title={
              progressoLote
                ? `Consultando ${progressoLote.feitos}/${progressoLote.total}...`
                : pendentesDeAndamentoCount === 0
                  ? 'Andamentos já atualizados'
                  : `Detalhar andamento de ${pendentesDeAndamentoCount} processo(s)`
            }
          >
            <History size={13} />
            {progressoLote && (
              <span className="btn-icon-badge">
                {progressoLote.feitos}/{progressoLote.total}
              </span>
            )}
          </button>
        )}

        {totalNaoLidos > 0 && (
          <button
            className="btn-icon-acao"
            onClick={onMarcarTodosLidos}
            title="Marcar todos como lidos"
          >
            <CheckCheck size={13} />
          </button>
        )}
      </div>
    </div>
  </div>
);
