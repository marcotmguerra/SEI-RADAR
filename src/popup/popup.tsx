import React, { useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { useDadosPopup } from './hooks/useDadosPopup';
import { useAndamentos } from './hooks/useAndamentos';
import { useOnboarding } from './hooks/useOnboarding';
import { RadarAnimado } from './componentes/RadarAnimado';
import { TelaOnboarding } from './componentes/TelaOnboarding';
import { CabecalhoPopup } from './componentes/CabecalhoPopup';
import { BarraStatus } from './componentes/BarraStatus';
import { BannersConexao } from './componentes/BannersConexao';
import { TelaConfiguracoes } from './componentes/TelaConfiguracoes';
import { BarraFiltros } from './componentes/BarraFiltros';
import { ListaProcessos } from './componentes/ListaProcessos';
import type { ConfiguracaoExtensao } from '../types';

interface PopupAppProps {
  modoLateral?: boolean;
}

export const PopupApp: React.FC<PopupAppProps> = ({ modoLateral = false }) => {
  const sincronizarOnboardingRef = useRef<((conf: ConfiguracaoExtensao) => void) | null>(null);

  const dados = useDadosPopup({
    modoLateral,
    aoCarregarConfig: (conf) => sincronizarOnboardingRef.current?.(conf),
  });

  const {
    andamentoExpandido,
    andamentosCarregando,
    progressoLote,
    pendentesDeAndamento,
    solicitarAndamentos,
    alternarAndamento,
  } = useAndamentos({
    andamentos: dados.andamentos,
    setAndamentos: dados.setAndamentos,
    processosFiltrados: dados.processosFiltrados,
    setMensagemAviso: dados.setMensagemAviso,
    setSemPermissaoDeHost: dados.setSemPermissaoDeHost,
  });

  const onboarding = useOnboarding({
    config: dados.config,
    handleSalvarConfig: dados.handleSalvarConfig,
    handleVerificarAgora: dados.handleVerificarAgora,
  });

  sincronizarOnboardingRef.current = onboarding.sincronizarComConfig;

  // Enquanto a configuração não chegou do armazenamento não dá para saber qual tela é a
  // certa. Sem este guarda, a tela principal aparecia por um quadro antes do onboarding.
  if (!dados.config) {
    return (
      <div className="popup-container onboarding-container tela-inicial">
        <RadarAnimado />
        <p className="onboarding-subtitle">Abrindo o Radar…</p>
      </div>
    );
  }

  if (onboarding.emOnboarding) {
    return (
      <TelaOnboarding
        etapa={onboarding.etapaOnboarding}
        onChangeEtapa={onboarding.setEtapaOnboarding}
        indiceMensagemSincronizacao={onboarding.indiceMensagemSincronizacao}
        resultadoPrimeiraCarga={onboarding.resultadoPrimeiraCarga}
        totalProcessosSalvos={dados.processos.length}
        escopo={onboarding.onboardingEscopo}
        onChangeEscopo={onboarding.setOnboardingEscopo}
        cpf={onboarding.onboardingCpf}
        onChangeCpf={onboarding.setOnboardingCpf}
        todosMarcadores={dados.todosMarcadores}
        marcadoresSelecionados={onboarding.onboardingMarcadores}
        onAlternarMarcador={onboarding.alternarMarcadorOnboarding}
        onAbrirSei={() => dados.handleAbrirSei()}
        previaEscopo={onboarding.previaEscopo}
        carregando={dados.carregando}
        onAtivarRadar={onboarding.handleConcluirOnboarding}
        onConfigurarDepois={onboarding.handleConfigurarDepois}
      />
    );
  }

  return (
    <div className="popup-container">
      <CabecalhoPopup
        config={dados.config}
        carregando={dados.carregando}
        modoLateral={modoLateral}
        idJanelaAtual={dados.idJanelaAtual}
        exibindoConfig={dados.exibindoConfig}
        onAbrirSei={() => dados.handleAbrirSei()}
        onVerificarAgora={() => dados.handleVerificarAgora()}
        onAlternarSom={dados.handleAlternarSom}
        onAbrirNaLateral={dados.handleAbrirNaLateral}
        onAlternarConfig={() => dados.setExibindoConfig(!dados.exibindoConfig)}
      />

      <BarraStatus
        status={dados.status}
        ultimaVerificacao={dados.ultimaVerificacao}
        config={dados.config}
        exibindoConfig={dados.exibindoConfig}
        confirmandoLimpeza={dados.confirmandoLimpeza}
        resumoHoje={dados.resumoHoje}
        onLimparProcessos={dados.handleLimparProcessos}
        onAbrirConfig={() => dados.setExibindoConfig(true)}
      />

      <BannersConexao
        status={dados.status}
        exibindoConfig={dados.exibindoConfig}
        semPermissaoDeHost={dados.semPermissaoDeHost}
        onAbrirSei={() => dados.handleAbrirSei()}
        onVerificarAgora={() => dados.handleVerificarAgora()}
        onAbrirConfig={() => dados.setExibindoConfig(true)}
      />

      {dados.exibindoConfig ? (
        <TelaConfiguracoes
          config={dados.config}
          todosMarcadores={dados.todosMarcadores}
          mensagemAviso={dados.mensagemAviso}
          onVoltar={() => dados.setExibindoConfig(false)}
          onAtualizarConfig={dados.setConfig}
          onAlternarMarcadorRadar={dados.alternarMarcadorRadar}
          onAlternarMarcadorNotificacao={dados.alternarMarcadorNotificacao}
          onAbrirSei={() => dados.handleAbrirSei()}
          onTestarNotificacao={dados.handleTestarNotificacao}
          onSalvarConfig={() => dados.handleSalvarConfig()}
        />
      ) : (
        <>
          <BarraFiltros
            termoBusca={dados.termoBusca}
            onChangeTermoBusca={dados.setTermoBusca}
            filtroTipo={dados.filtroTipo}
            onChangeFiltroTipo={dados.setFiltroTipo}
            periodoFiltro={dados.periodoFiltro}
            onChangePeriodoFiltro={dados.setPeriodoFiltro}
            marcadorFiltro={dados.marcadorFiltro}
            onChangeMarcadorFiltro={dados.setMarcadorFiltro}
            todosMarcadores={dados.todosMarcadores}
            totalProcessos={dados.processos.length}
            totalMeus={dados.totalMeus}
            totalNaoLidos={dados.totalNaoLidos}
            totalSemAtribuicao={dados.totalSemAtribuicao}
            totalDeOutros={dados.totalDeOutros}
            totalComPrazo={dados.totalComPrazo}
            totalFiltrados={dados.processosFiltrados.length}
            pendentesDeAndamentoCount={pendentesDeAndamento.length}
            progressoLote={progressoLote}
            onDetalharAndamentos={() => solicitarAndamentos(pendentesDeAndamento)}
            onMarcarTodosLidos={dados.handleMarcarTodosLidos}
          />

          <ListaProcessos
            carregando={dados.carregando}
            totalProcessosSalvos={dados.processos.length}
            processosFiltrados={dados.processosFiltrados}
            config={dados.config}
            filtroTipo={dados.filtroTipo}
            andamentos={dados.andamentos}
            andamentoExpandido={andamentoExpandido}
            andamentosCarregando={andamentosCarregando}
            onVerificarAgora={() => dados.handleVerificarAgora()}
            onAcompanharTodosUnidade={() => dados.handleSalvarConfig({ escopoRadar: 'unidade' })}
            onAbrirSei={(url) => dados.handleAbrirSei(url)}
            onAlternarAndamento={alternarAndamento}
            onRecarregarAndamento={(proc) => solicitarAndamentos([proc], true)}
            onMarcarLido={dados.handleMarcarLido}
          />
        </>
      )}
    </div>
  );
};

const elementoRoot = document.getElementById('root');
if (elementoRoot) {
  const root = createRoot(elementoRoot);
  root.render(<PopupApp modoLateral={document.body.classList.contains('modo-lateral')} />);
}
