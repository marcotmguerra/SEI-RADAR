import React from 'react';
import { ArrowRight, Lock, ShieldCheck, Zap } from 'lucide-react';
import { RadarAnimado } from './RadarAnimado';

interface OnboardingBoasVindasProps {
  onComecar: () => void;
}

export const OnboardingBoasVindas: React.FC<OnboardingBoasVindasProps> = ({ onComecar }) => (
  <div className="popup-container onboarding-container">
    <div className="boas-vindas">
      <RadarAnimado />

      <h1 className="boas-vindas-titulo">SEI! Radar</h1>
      <p className="boas-vindas-linha">
        Ele fica de olho na sua caixa do SEI e avisa quando chega processo novo — sem você precisar
        ficar atualizando a página.
      </p>

      <ul className="boas-vindas-lista">
        <li>
          <span className="boas-vindas-icone">
            <Lock size={15} />
          </span>
          <div>
            <strong>Só leitura, sempre.</strong> O Radar lê o que já está na sua tela do SEI. Ele
            não abre, não move, não assina e não altera nada.
          </div>
        </li>
        <li>
          <span className="boas-vindas-icone">
            <ShieldCheck size={15} />
          </span>
          <div>
            <strong>Nada sai do seu navegador.</strong> Não existe servidor, conta nem senha: os
            processos ficam guardados só na sua máquina.
          </div>
        </li>
        <li>
          <span className="boas-vindas-icone">
            <Zap size={15} />
          </span>
          <div>
            <strong>Configuração em um passo.</strong> Você escolhe o que quer acompanhar e o Radar
            cuida do resto.
          </div>
        </li>
      </ul>
    </div>

    <footer className="onboarding-footer">
      <button className="btn-primary-full btn-cta" onClick={onComecar}>
        Começar
        <ArrowRight size={14} />
      </button>
      <p className="onboarding-passo">Passo 1 de 2</p>
    </footer>
  </div>
);
