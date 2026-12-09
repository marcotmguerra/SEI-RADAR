import React from 'react';
import {
  CalendarClock,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  History,
  Sparkles,
  User,
} from 'lucide-react';
import { formatarHora } from '../utils/datas';
import { AndamentoBox } from './AndamentoBox';
import type { AndamentoProcesso, ProcessoSei } from '../../types';

interface CartaoProcessoProps {
  processo: ProcessoSei;
  ehMeu: boolean;
  andamento: AndamentoProcesso | undefined;
  andamentoAberto: boolean;
  andamentoCarregando: boolean;
  marcadorExpandidoNome: string | null;
  onAbrirSei: (url: string) => void;
  onAlternarMarcador: (nome: string) => void;
  onAlternarAndamento: () => void;
  onRecarregarAndamento: () => void;
  onMarcarLido: (evento: React.MouseEvent) => void;
}

export const CartaoProcesso: React.FC<CartaoProcessoProps> = ({
  processo,
  ehMeu,
  andamento,
  andamentoAberto,
  andamentoCarregando,
  marcadorExpandidoNome,
  onAbrirSei,
  onAlternarMarcador,
  onAlternarAndamento,
  onRecarregarAndamento,
  onMarcarLido,
}) => {
  const prazoVencido = Boolean(processo.prazo && new Date(processo.prazo) < new Date());

  return (
    <article
      className={`process-card ${!processo.lido ? 'unread' : ''}`}
      onClick={() => onAbrirSei(processo.link)}
      style={{ cursor: 'pointer' }}
    >
      <div className="process-header">
        <a
          href={processo.link}
          className="process-number"
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            onAbrirSei(processo.link);
          }}
        >
          {processo.numero}
          <ExternalLink size={11} />
        </a>

        <div className="process-badges">
          {processo.prazoTexto && (
            <span
              className="badge-prazo"
              title={
                prazoVencido
                  ? `Prazo vencido em ${processo.prazoTexto}`
                  : `Retorno programado para ${processo.prazoTexto}`
              }
            >
              <CalendarClock size={10} style={{ marginRight: 2 }} />
              {processo.prazoTexto}
            </span>
          )}
          {processo.atribuidoPara && (
            <span className={`badge-attribution ${ehMeu ? 'mine' : ''}`}>
              <User size={10} style={{ marginRight: 2 }} />
              {processo.atribuidoPara}
            </span>
          )}
          {!processo.lido && processo.motivoAtualizacao && (
            <span className="badge-updated">
              <Sparkles size={9} style={{ marginRight: 2 }} />
              Atualizado
            </span>
          )}
          {!processo.lido && !processo.motivoAtualizacao && (
            <span className="badge-new">Novo</span>
          )}
        </div>
      </div>

      <div className="process-subject">{processo.assunto || 'Sem assunto especificado'}</div>

      {processo.marcadores && processo.marcadores.length > 0 && (
        <div className="card-markers-row">
          {processo.marcadores.map((m) => {
            const expandido = marcadorExpandidoNome === m.nome;
            return (
              <button
                key={m.nome}
                type="button"
                className={`card-marker-badge ${m.texto ? 'has-text' : ''} ${
                  expandido ? 'expanded' : ''
                }`}
                title={m.texto || m.nome}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!m.texto) return;
                  onAlternarMarcador(m.nome);
                }}
              >
                {m.nome}
                {m.texto &&
                  (expandido ? (
                    <ChevronUp size={9} style={{ marginLeft: 2 }} />
                  ) : (
                    <ChevronDown size={9} style={{ marginLeft: 2 }} />
                  ))}
              </button>
            );
          })}
        </div>
      )}

      {marcadorExpandidoNome && (
        <div className="marker-detail-box" onClick={(e) => e.stopPropagation()}>
          {processo.marcadores?.find((m) => m.nome === marcadorExpandidoNome)?.texto}
        </div>
      )}

      {andamentoAberto && (
        <AndamentoBox
          carregando={andamentoCarregando}
          andamento={andamento}
          onTentarDeNovo={onRecarregarAndamento}
          onAbrirLink={onAbrirSei}
        />
      )}

      <div className="process-footer">
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Clock size={11} />
          {formatarHora(processo.detectadoEm)}
        </span>

        <button
          className="btn-read-toggle"
          onClick={(e) => {
            e.stopPropagation();
            onAlternarAndamento();
          }}
          title="Ver de onde veio o processo e quando foi enviado"
        >
          <History size={12} />
          Andamento
          {andamentoAberto ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
        </button>

        {!processo.lido && (
          <button
            className="btn-read-toggle"
            onClick={onMarcarLido}
            title="Marcar como lido"
          >
            <CheckCircle size={12} />
            Marcar lido
          </button>
        )}
      </div>
    </article>
  );
};
