import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { RadarAnimado } from './RadarAnimado';

interface OnboardingSincronizandoProps {
  mensagem: string;
}

export const OnboardingSincronizando: React.FC<OnboardingSincronizandoProps> = ({ mensagem }) => (
  <div className="popup-container onboarding-container">
    <div className="sincronizando">
      <RadarAnimado />
      <h1 className="sincronizando-titulo">Carregando seus processos</h1>
      <p className="sincronizando-mensagem" aria-live="polite">
        {mensagem}
      </p>
      <div className="sincronizando-trilha" aria-hidden="true">
        <span className="sincronizando-progresso" />
      </div>
      <p className="sincronizando-nota">
        <ShieldCheck size={13} />
        Lendo o que já está na sua tela do SEI. Nada é alterado.
      </p>
    </div>
  </div>
);
