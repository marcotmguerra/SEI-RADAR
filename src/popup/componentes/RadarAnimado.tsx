import React from 'react';
import { Check } from 'lucide-react';

/**
 * Radar animado da tela de sincronização.
 *
 * SVG inline em vez de biblioteca de animação: são poucos elementos, o bundle da extensão
 * não cresce e a varredura é um único `transform: rotate()`, que o compositor resolve sem
 * repintar. O bloco global de `prefers-reduced-motion` no CSS desliga tudo sozinho.
 */
export const RadarAnimado: React.FC<{ concluido?: boolean }> = ({ concluido = false }) => (
  <div className={`radar-animado ${concluido ? 'concluido' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 160 160" className="radar-svg">
      <circle className="radar-anel" cx="80" cy="80" r="72" />
      <circle className="radar-anel radar-anel--2" cx="80" cy="80" r="52" />
      <circle className="radar-anel radar-anel--3" cx="80" cy="80" r="32" />
      <line className="radar-cruz" x1="80" y1="8" x2="80" y2="152" />
      <line className="radar-cruz" x1="8" y1="80" x2="152" y2="80" />
      {!concluido && (
        <g className="radar-varredura">
          <defs>
            <linearGradient id="gradienteVarredura" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--cor-petroleo)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--cor-petroleo)" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path d="M80 80 L152 80 A72 72 0 0 0 80 8 Z" fill="url(#gradienteVarredura)" />
          <line x1="80" y1="80" x2="80" y2="8" className="radar-agulha" />
        </g>
      )}
      <circle className="radar-centro" cx="80" cy="80" r="5" />
      {!concluido && (
        <>
          <circle className="radar-eco radar-eco--1" cx="112" cy="52" r="4" />
          <circle className="radar-eco radar-eco--2" cx="54" cy="104" r="4" />
          <circle className="radar-eco radar-eco--3" cx="104" cy="112" r="4" />
        </>
      )}
    </svg>
    {concluido && (
      <span className="radar-selo-pronto">
        <Check size={30} strokeWidth={3} />
      </span>
    )}
  </div>
);
