import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { RadarAnimado } from './RadarAnimado';

interface OnboardingProntoProps {
  total: number;
  faltaAcesso: boolean;
  onAbrirSei: () => void;
  onConcluir: () => void;
}

export const OnboardingPronto: React.FC<OnboardingProntoProps> = ({
  total,
  faltaAcesso,
  onAbrirSei,
  onConcluir,
}) => {
  const naoCarregou = total === 0;

  return (
    <div className="popup-container onboarding-container">
      <div className="pronto">
        <RadarAnimado concluido />

        {naoCarregou ? (
          <>
            <h1 className="pronto-titulo">Radar ativado</h1>
            <p className="pronto-linha">
              {faltaAcesso
                ? 'Ainda não consegui ler nada: abra o SEI numa aba e o Radar carrega seus processos na hora.'
                : 'Nenhum processo entrou no seu radar por enquanto. Abra o SEI para o Radar fazer a primeira leitura.'}
            </p>
            <button className="btn-primary-full btn-cta" onClick={onAbrirSei}>
              <ExternalLink size={14} />
              Abrir o SEI
            </button>
            <button type="button" className="btn-skip-onboarding" onClick={onConcluir}>
              Ver o Radar mesmo assim
            </button>
          </>
        ) : (
          <>
            <h1 className="pronto-titulo">Tudo pronto!</h1>
            <p className="pronto-contador">
              <strong>{total}</strong> {total === 1 ? 'processo' : 'processos'} no seu Radar
            </p>
            <p className="pronto-linha">
              A partir de agora, você é avisado quando chegar algo novo. Esta primeira leitura é só
              o retrato do que já existia — ela não gera notificação.
            </p>
            <button className="btn-primary-full btn-cta" onClick={onConcluir}>
              Ver meus processos
              <ArrowRight size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
