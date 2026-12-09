import React from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { formatarDataHora } from '../utils/datas';
import type { AndamentoProcesso } from '../../types';

interface AndamentoBoxProps {
  carregando: boolean;
  andamento: AndamentoProcesso | undefined;
  onTentarDeNovo: () => void;
  onAbrirLink: (url: string) => void;
}

export const AndamentoBox: React.FC<AndamentoBoxProps> = ({
  carregando,
  andamento,
  onTentarDeNovo,
  onAbrirLink,
}) => (
  <div className="andamento-box" onClick={(e) => e.stopPropagation()}>
    {carregando ? (
      <span className="andamento-status">
        <RefreshCw size={11} className="spin" /> Consultando o andamento no SEI...
      </span>
    ) : andamento?.erro ? (
      <div className="andamento-erro">
        <span>{andamento.erro}</span>
        <button className="btn-read-toggle" onClick={onTentarDeNovo}>
          Tentar de novo
        </button>
      </div>
    ) : andamento ? (
      <>
        <dl className="andamento-grid">
          <div>
            <dt>Unidade geradora</dt>
            <dd>{andamento.unidadeGeradora || '—'}</dd>
          </div>
          <div>
            <dt>Enviado por</dt>
            <dd>{andamento.enviadoPorUnidade || '—'}</dd>
          </div>
          <div>
            <dt>Data de envio</dt>
            <dd>{formatarDataHora(andamento.dataEnvio)}</dd>
          </div>
          <div>
            <dt>Última atualização</dt>
            <dd>{formatarDataHora(andamento.atualizadoEmSei)}</dd>
          </div>
          {andamento.linhas.length > 0 && (
            <div className="andamento-grid-full">
              <dt>Descrição</dt>
              <dd>{andamento.linhas[andamento.linhas.length - 1]?.descricao || '—'}</dd>
            </div>
          )}
        </dl>
        {andamento.linkAndamento && (
          <a
            href={andamento.linkAndamento}
            className="andamento-link"
            target="_blank"
            rel="noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              onAbrirLink(andamento.linkAndamento!);
            }}
          >
            Ver andamento completo no SEI
            <ExternalLink size={10} />
          </a>
        )}
      </>
    ) : (
      <span className="andamento-status">Andamento indisponível.</span>
    )}
  </div>
);
