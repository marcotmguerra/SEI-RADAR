import React from 'react';
import { MENSAGENS_SINCRONIZACAO, type EtapaOnboarding } from '../hooks/useOnboarding';
import type { EscopoRadar, ResultadoVerificacaoSei } from '../../types';
import { OnboardingBoasVindas } from './OnboardingBoasVindas';
import { OnboardingSincronizando } from './OnboardingSincronizando';
import { OnboardingPronto } from './OnboardingPronto';
import { OnboardingEscopo } from './OnboardingEscopo';

interface TelaOnboardingProps {
  etapa: EtapaOnboarding;
  onChangeEtapa: (etapa: EtapaOnboarding) => void;
  indiceMensagemSincronizacao: number;
  resultadoPrimeiraCarga: ResultadoVerificacaoSei | null;
  totalProcessosSalvos: number;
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

export const TelaOnboarding: React.FC<TelaOnboardingProps> = ({
  etapa,
  onChangeEtapa,
  indiceMensagemSincronizacao,
  resultadoPrimeiraCarga,
  totalProcessosSalvos,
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
  if (etapa === 'boas-vindas') {
    return <OnboardingBoasVindas onComecar={() => onChangeEtapa('escopo')} />;
  }

  if (etapa === 'sincronizando') {
    return (
      <OnboardingSincronizando
        mensagem={MENSAGENS_SINCRONIZACAO[indiceMensagemSincronizacao] ?? 'Conectando ao SEI…'}
      />
    );
  }

  if (etapa === 'pronto') {
    // A primeira carga é sempre um retrato silencioso do que já existia: ela devolve
    // `novos: 0` por definição. O número que significa alguma coisa aqui é o total.
    const total = resultadoPrimeiraCarga?.total ?? totalProcessosSalvos;
    const faltaAcesso = Boolean(resultadoPrimeiraCarga?.semPermissao);

    return (
      <OnboardingPronto
        total={total}
        faltaAcesso={faltaAcesso}
        onAbrirSei={onAbrirSei}
        onConcluir={() => onChangeEtapa('concluido')}
      />
    );
  }

  return (
    <OnboardingEscopo
      escopo={escopo}
      onChangeEscopo={onChangeEscopo}
      cpf={cpf}
      onChangeCpf={onChangeCpf}
      todosMarcadores={todosMarcadores}
      marcadoresSelecionados={marcadoresSelecionados}
      onAlternarMarcador={onAlternarMarcador}
      onAbrirSei={onAbrirSei}
      previaEscopo={previaEscopo}
      carregando={carregando}
      onAtivarRadar={onAtivarRadar}
      onConfigurarDepois={onConfigurarDepois}
    />
  );
};
