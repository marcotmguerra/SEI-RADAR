import { useEffect, useState } from 'react';
import { descreverEscopoRadar } from '../../shared/radar';
import type {
  ConfiguracaoExtensao,
  EscopoRadar,
  ResultadoVerificacaoSei,
} from '../../types';

/**
 * Etapas da primeira abertura. A tela de escopo já existia; as outras três foram
 * acrescentadas para que a primeira carga deixe de ser um vazio de ~2 segundos.
 */
export type EtapaOnboarding = 'boas-vindas' | 'escopo' | 'sincronizando' | 'pronto' | 'concluido';

/** Mensagens que se revezam durante a primeira sincronização, na ordem em que o trabalho acontece */
export const MENSAGENS_SINCRONIZACAO = [
  'Conectando ao SEI…',
  'Lendo a caixa da unidade…',
  'Aplicando o seu radar…',
  'Organizando os processos…',
];

const INTERVALO_MENSAGEM_MS = 900;

interface UseOnboardingOpcoes {
  config: ConfiguracaoExtensao | null;
  handleSalvarConfig: (
    novaConfiguracao?: Partial<ConfiguracaoExtensao>,
    opcoes?: { silencioso?: boolean }
  ) => Promise<void>;
  handleVerificarAgora: (pisoMs?: number) => Promise<ResultadoVerificacaoSei | null>;
}

export const useOnboarding = ({
  config,
  handleSalvarConfig,
  handleVerificarAgora,
}: UseOnboardingOpcoes) => {
  const [etapaOnboarding, setEtapaOnboarding] = useState<EtapaOnboarding>('boas-vindas');
  const [onboardingEscopo, setOnboardingEscopo] = useState<EscopoRadar>('atribuidos');
  const [onboardingCpf, setOnboardingCpf] = useState('');
  const [onboardingMarcadores, setOnboardingMarcadores] = useState<string[]>([]);
  const [resultadoPrimeiraCarga, setResultadoPrimeiraCarga] =
    useState<ResultadoVerificacaoSei | null>(null);
  const [indiceMensagemSincronizacao, setIndiceMensagemSincronizacao] = useState(0);

  const sincronizarComConfig = (conf: ConfiguracaoExtensao) => {
    setOnboardingEscopo(conf.escopoRadar || 'atribuidos');
    setOnboardingCpf(conf.usuarioSigla || '');
    setOnboardingMarcadores(conf.marcadoresRadar || []);
  };

  // Reveza as mensagens da tela de sincronização.
  //
  // Amarrado à etapa, e não ao mount: salvar as configurações abre o pedido nativo de
  // permissão, o popup perde o foco e um timer iniciado no mount voltaria fora de hora.
  useEffect(() => {
    if (etapaOnboarding !== 'sincronizando') return;

    setIndiceMensagemSincronizacao(0);
    const intervalo = setInterval(() => {
      setIndiceMensagemSincronizacao((i) => Math.min(i + 1, MENSAGENS_SINCRONIZACAO.length - 1));
    }, INTERVALO_MENSAGEM_MS);

    return () => clearInterval(intervalo);
  }, [etapaOnboarding]);

  /**
   * Grava o escopo escolhido e faz a primeira carga com a tela de sincronização à frente.
   *
   * A ordem importa: a etapa muda **antes** dos awaits. Salvar dispara o pedido nativo de
   * permissão e a primeira leitura do SEI, que juntos passam de um segundo — antes disso
   * ficava a tela de escopo congelada, sem nenhum sinal de que algo estava acontecendo.
   */
  const iniciarPrimeiraCarga = async (atualizacoes: Partial<ConfiguracaoExtensao>) => {
    if (!config) return;
    setEtapaOnboarding('sincronizando');
    await handleSalvarConfig(atualizacoes, { silencioso: true });
    // Piso maior que o normal: a varredura do radar precisa completar ao menos uma volta
    // para não piscar na tela quando o SEI responde rápido.
    const resultado = await handleVerificarAgora(2400);
    setResultadoPrimeiraCarga(resultado);
    setEtapaOnboarding('pronto');
  };

  const handleConcluirOnboarding = () =>
    iniciarPrimeiraCarga({
      escopoRadar: onboardingEscopo,
      usuarioSigla: onboardingCpf || config?.usuarioSigla || '',
      marcadoresRadar: onboardingMarcadores,
      radarOnboardingConcluido: true,
      primeiraCargaRealizada: false,
    });

  const handleConfigurarDepois = () =>
    iniciarPrimeiraCarga({
      escopoRadar: 'unidade',
      radarOnboardingConcluido: true,
      primeiraCargaRealizada: false,
    });

  const alternarMarcadorOnboarding = (marcador: string) => {
    const existe = onboardingMarcadores.some(
      (m) => m.toLowerCase().trim() === marcador.toLowerCase().trim()
    );
    if (existe) {
      setOnboardingMarcadores(
        onboardingMarcadores.filter((m) => m.toLowerCase().trim() !== marcador.toLowerCase().trim())
      );
    } else {
      setOnboardingMarcadores([...onboardingMarcadores, marcador]);
    }
  };

  // Renderização do Onboarding Inicial.
  //
  // As etapas "sincronizando" e "pronto" precisam continuar valendo mesmo depois de
  // `radarOnboardingConcluido` virar true: é justamente ao salvar que a primeira carga
  // começa, e é ela que essas telas mostram.
  const emOnboarding =
    Boolean(config) &&
    (!config!.radarOnboardingConcluido ||
      etapaOnboarding === 'sincronizando' ||
      etapaOnboarding === 'pronto');

  const previaEscopo = config
    ? descreverEscopoRadar({
        ...config,
        escopoRadar: onboardingEscopo,
        usuarioSigla: onboardingCpf || config.usuarioSigla,
        marcadoresRadar: onboardingMarcadores,
      })
    : '';

  return {
    etapaOnboarding,
    setEtapaOnboarding,
    onboardingEscopo,
    setOnboardingEscopo,
    onboardingCpf,
    setOnboardingCpf,
    onboardingMarcadores,
    resultadoPrimeiraCarga,
    indiceMensagemSincronizacao,
    emOnboarding,
    previaEscopo,
    sincronizarComConfig,
    alternarMarcadorOnboarding,
    handleConcluirOnboarding,
    handleConfigurarDepois,
  };
};
