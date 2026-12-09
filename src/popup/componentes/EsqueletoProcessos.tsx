import React from 'react';

/** Cartões-fantasma exibidos enquanto a primeira leva de processos não chegou */
export const EsqueletoProcessos: React.FC<{ quantidade?: number }> = ({ quantidade = 4 }) => (
  <div className="lista-esqueleto" aria-hidden="true">
    {Array.from({ length: quantidade }, (_, i) => (
      <div className="processo-esqueleto" key={i} style={{ animationDelay: `${i * 90}ms` }}>
        <div className="esqueleto-linha esqueleto-linha--titulo" />
        <div className="esqueleto-linha esqueleto-linha--assunto" />
        <div className="esqueleto-chips">
          <div className="esqueleto-chip" />
          <div className="esqueleto-chip esqueleto-chip--curto" />
        </div>
      </div>
    ))}
  </div>
);
