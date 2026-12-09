import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  limparProcessos,
  marcarProcessoComoLido,
  marcarTodosProcessosComoLidos,
  obterAndamentos,
  obterConfiguracao,
  obterFiltrosUi,
  obterMarcadoresDisponiveis,
  obterProcessos,
  obterStatusSessao,
  salvarConfiguracao,
  salvarFiltrosUi,
} from '../../shared/storage';
import {
  ehAtribuidoAOutraPessoa,
  ehProcessoAtribuido,
  ehSemAtribuicao,
  temPrazo,
} from '../../shared/radar';
import { suportaPainelLateral } from '../../shared/painel-lateral';
import { ehOrigemSuportada, solicitarPermissaoParaUrl } from '../../shared/permissoes';
import { ehHoje, ehOntem } from '../utils/datas';
import type {
  AndamentoProcesso,
  ConfiguracaoExtensao,
  FiltroTipo,
  PeriodoFiltro,
  ProcessoSei,
  ResultadoVerificacaoSei,
  StatusSessao,
} from '../../types';

interface UseDadosPopupOpcoes {
  modoLateral: boolean;
  aoCarregarConfig?: (config: ConfiguracaoExtensao) => void;
}

export const useDadosPopup = ({
  modoLateral,
  aoCarregarConfig,
}: UseDadosPopupOpcoes) => {
  const [processos, setProcessos] = useState<ProcessoSei[]>([]);
  const [config, setConfig] = useState<ConfiguracaoExtensao | null>(null);
  const [marcadoresDisponiveis, setMarcadoresDisponiveis] = useState<string[]>([]);
  const [andamentos, setAndamentos] = useState<Record<string, AndamentoProcesso>>({});
  const [status, setStatus] = useState<StatusSessao>('verificando');
  const [ultimaVerificacao, setUltimaVerificacao] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [termoBusca, setTermoBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todos');
  const [periodoFiltro, setPeriodoFiltro] = useState<PeriodoFiltro>('todos');
  const [marcadorFiltro, setMarcadorFiltro] = useState<string | null>(null);
  const [filtrosCarregados, setFiltrosCarregados] = useState(false);
  const [exibindoConfig, setExibindoConfig] = useState(false);
  const [mensagemAviso, setMensagemAviso] = useState<string | null>(null);
  const [idJanelaAtual, setIdJanelaAtual] = useState<number | null>(null);
  const [confirmandoLimpeza, setConfirmandoLimpeza] = useState(false);
  const [semPermissaoDeHost, setSemPermissaoDeHost] = useState(false);

  const timeoutConfirmacaoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aoCarregarConfigRef = useRef(aoCarregarConfig);
  const filtrosCarregadosRef = useRef(filtrosCarregados);

  aoCarregarConfigRef.current = aoCarregarConfig;
  filtrosCarregadosRef.current = filtrosCarregados;

  // Carrega dados iniciais e dispara checagem rápida
  const carregarDados = async () => {
    try {
      const [procs, conf, sessao, marcadores, andamentosSalvos, filtrosSalvos] = await Promise.all([
        obterProcessos(),
        obterConfiguracao(),
        obterStatusSessao(),
        obterMarcadoresDisponiveis(),
        obterAndamentos(),
        obterFiltrosUi(),
      ]);
      setProcessos(procs);
      setConfig(conf);
      setStatus(sessao.status);
      setUltimaVerificacao(sessao.ultimaVerificacao);
      setMarcadoresDisponiveis(marcadores);
      setAndamentos(andamentosSalvos);

      // Restaura os filtros só na primeira carga, para não desfazer escolhas em andamento
      if (!filtrosCarregadosRef.current) {
        setFiltroTipo(filtrosSalvos.filtroTipo);
        setPeriodoFiltro(filtrosSalvos.periodoFiltro);
        setMarcadorFiltro(filtrosSalvos.marcadorFiltro);
        setFiltrosCarregados(true);
      }

      if (conf) {
        aoCarregarConfigRef.current?.(conf);
      }
    } catch (erro) {
      console.error('Erro ao carregar dados do popup:', erro);
    }
  };

  useEffect(() => {
    carregarDados();
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime
        .sendMessage<{ tipo: string }, ResultadoVerificacaoSei>({ tipo: 'VERIFICAR_AGORA' })
        .then((resposta) => {
          setSemPermissaoDeHost(Boolean(resposta?.semPermissao));
          return carregarDados();
        })
        .catch(() => {});
    }
  }, []);

  // Pré-carrega o windowId no mount para abrir na lateral
  useEffect(() => {
    if (modoLateral || !suportaPainelLateral()) return;

    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then((abas) => {
        const id = abas[0]?.windowId;
        if (typeof id === 'number') setIdJanelaAtual(id);
      })
      .catch(() => {
        // Sem windowId, o botão de painel lateral fica desabilitado
      });
  }, [modoLateral]);

  // Limpa o timeout de confirmação pendente ao desmontar
  useEffect(() => {
    return () => {
      if (timeoutConfirmacaoRef.current) clearTimeout(timeoutConfirmacaoRef.current);
    };
  }, []);

  // Persiste os filtros para que sobrevivam ao fechamento do popup
  useEffect(() => {
    if (!filtrosCarregados) return;
    salvarFiltrosUi({ filtroTipo, periodoFiltro, marcadorFiltro }).catch(() => {
      // Preferência de interface: falhar em silêncio é aceitável
    });
  }, [filtrosCarregados, filtroTipo, periodoFiltro, marcadorFiltro]);

  // Dispara verificação manual imediata. Devolve o resultado para quem precisa dele —
  // a tela de sincronização do onboarding decide o que mostrar a partir dele.
  const handleVerificarAgora = async (
    pisoMs = 600
  ): Promise<ResultadoVerificacaoSei | null> => {
    setCarregando(true);
    const inicio = Date.now();
    let resultado: ResultadoVerificacaoSei | null = null;
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        const resposta = await chrome.runtime.sendMessage<
          { tipo: string },
          ResultadoVerificacaoSei
        >({ tipo: 'VERIFICAR_AGORA' });
        resultado = resposta ?? null;
        setSemPermissaoDeHost(Boolean(resposta?.semPermissao));
      }
      await carregarDados();
    } catch (erro) {
      console.error('Erro na verificação manual:', erro);
    } finally {
      const restante = pisoMs - (Date.now() - inicio);
      if (restante > 0) {
        await new Promise((resolve) => setTimeout(resolve, restante));
      }
      setCarregando(false);
    }
    return resultado;
  };

  // Abre ou foca a aba do SEI
  const handleAbrirSei = async (urlDestino?: string) => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      await chrome.runtime.sendMessage({ tipo: 'ABRIR_SEI', url: urlDestino });
    } else if (config) {
      window.open(urlDestino || config.urlControle, '_blank');
    }
  };

  // Marca um processo individual como lido
  const handleMarcarLido = async (numero: string, evento: React.MouseEvent) => {
    evento.stopPropagation();
    const atualizados = await marcarProcessoComoLido(numero);
    setProcessos(atualizados);
  };

  // Marca todos os processos como lidos
  const handleMarcarTodosLidos = async () => {
    const atualizados = await marcarTodosProcessosComoLidos();
    setProcessos(atualizados);
  };

  // Remove do armazenamento todos os processos sincronizados (exige confirmação em dois cliques)
  const handleLimparProcessos = async () => {
    if (!confirmandoLimpeza) {
      setConfirmandoLimpeza(true);
      timeoutConfirmacaoRef.current = setTimeout(() => setConfirmandoLimpeza(false), 4000);
      return;
    }

    if (timeoutConfirmacaoRef.current) {
      clearTimeout(timeoutConfirmacaoRef.current);
      timeoutConfirmacaoRef.current = null;
    }
    setConfirmandoLimpeza(false);

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      await chrome.runtime.sendMessage({ tipo: 'LIMPAR_PROCESSOS' });
    } else {
      await limparProcessos();
    }

    setProcessos([]);
    await carregarDados();
    setMensagemAviso('Processos removidos.');
    setTimeout(() => setMensagemAviso(null), 1500);
  };

  // Salva alterações de configuração
  const handleSalvarConfig = async (
    novaConfiguracao?: Partial<ConfiguracaoExtensao>,
    // Durante o onboarding quem manda na tela é a máquina de etapas: o "Configurações
    // salvas!" e o fechamento automático do painel só fazem sentido na tela de opções.
    opcoes: { silencioso?: boolean } = {}
  ) => {
    if (!config) return;
    const configAtualizada = { ...config, ...(novaConfiguracao || {}) };

    // Solicita, neste gesto do usuário, acesso apenas ao domínio do SEI configurado —
    // necessário para a verificação em segundo plano funcionar sem uma aba do SEI aberta
    let avisoPermissao: string | null = null;
    if (configAtualizada.urlControle) {
      if (!ehOrigemSuportada(configAtualizada.urlControle)) {
        setSemPermissaoDeHost(true);
        avisoPermissao =
          'Configurações salvas. Este domínio não é elegível para verificação em segundo plano (suportamos .gov.br, .jus.br, .leg.br, .mp.br e .def.br) — o Radar continua funcionando normalmente com uma aba do SEI aberta.';
      } else {
        const concedida = await solicitarPermissaoParaUrl(configAtualizada.urlControle);
        setSemPermissaoDeHost(!concedida);
        if (!concedida) {
          avisoPermissao =
            'Sem problema: configurações salvas. Sem essa permissão, o Radar sincroniza normalmente sempre que houver uma aba do SEI aberta.';
        }
      }
    }

    setConfig(configAtualizada);
    await salvarConfiguracao(configAtualizada);

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      await chrome.runtime.sendMessage({
        tipo: 'SALVAR_CONFIGURACAO',
        configuracao: configAtualizada,
      });
    }

    if (opcoes.silencioso) {
      await carregarDados();
      return;
    }

    setMensagemAviso(avisoPermissao || 'Configurações salvas!');
    await carregarDados();
    setTimeout(() => {
      setMensagemAviso(null);
      setExibindoConfig(false);
    }, avisoPermissao ? 3000 : 1000);
  };

  // Dispara notificação de teste
  const handleTestarNotificacao = async () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      await chrome.runtime.sendMessage({ tipo: 'TESTAR_NOTIFICACAO' });
    }
  };

  // Abre o painel lateral de forma síncrona
  const handleAbrirNaLateral = () => {
    if (!suportaPainelLateral() || idJanelaAtual === null) return;

    chrome.sidePanel
      .open({ windowId: idJanelaAtual })
      .then(() => {
        window.close();
      })
      .catch((erro: unknown) => {
        console.error('Falha ao abrir o painel lateral:', erro);
        setMensagemAviso('Não foi possível abrir o painel lateral.');
      });
  };

  // Alterna o radar sonoro direto pelo cabeçalho
  const handleAlternarSom = async () => {
    if (!config) return;
    const somAtivo = !config.somAtivo;
    setConfig({ ...config, somAtivo });
    await salvarConfiguracao({ somAtivo });
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      await chrome.runtime.sendMessage({
        tipo: 'SALVAR_CONFIGURACAO',
        configuracao: { somAtivo },
      });
    }
  };

  // Combinação de todos os marcadores únicos conhecidos
  const todosMarcadores = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const m of marcadoresDisponiveis) {
      if (m && m.trim()) mapa.set(m.trim().toLowerCase(), m.trim());
    }
    for (const proc of processos) {
      if (proc.marcadores) {
        for (const m of proc.marcadores) {
          if (m.nome && m.nome.trim()) mapa.set(m.nome.trim().toLowerCase(), m.nome.trim());
        }
      }
    }
    if (config?.marcadoresRadar) {
      for (const m of config.marcadoresRadar) {
        if (m && m.trim()) mapa.set(m.trim().toLowerCase(), m.trim());
      }
    }
    if (config?.marcadoresNotificacao) {
      for (const m of config.marcadoresNotificacao) {
        if (m && m.trim()) mapa.set(m.trim().toLowerCase(), m.trim());
      }
    }
    return Array.from(mapa.values()).sort((a, b) =>
      a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
    );
  }, [marcadoresDisponiveis, processos, config?.marcadoresRadar, config?.marcadoresNotificacao]);

  // Alterna marcador nas configurações do radar
  const alternarMarcadorRadar = (marcador: string) => {
    if (!config) return;
    const lista = config.marcadoresRadar || [];
    const existe = lista.some((m) => m.toLowerCase().trim() === marcador.toLowerCase().trim());
    const atualizada = existe
      ? lista.filter((m) => m.toLowerCase().trim() !== marcador.toLowerCase().trim())
      : [...lista, marcador];
    setConfig({ ...config, marcadoresRadar: atualizada });
  };

  // Alterna marcador nas notificações
  const alternarMarcadorNotificacao = (marcador: string) => {
    if (!config) return;
    const lista = config.marcadoresNotificacao || [];
    const existe = lista.some((m) => m.toLowerCase().trim() === marcador.toLowerCase().trim());
    const atualizada = existe
      ? lista.filter((m) => m.toLowerCase().trim() !== marcador.toLowerCase().trim())
      : [...lista, marcador];
    setConfig({ ...config, marcadoresNotificacao: atualizada });
  };

  // Contagem de processos atribuídos a mim
  const totalMeus = useMemo(() => {
    return processos.filter((p) => ehProcessoAtribuido(p, config?.usuarioSigla)).length;
  }, [processos, config?.usuarioSigla]);

  const totalNaoLidos = useMemo(() => {
    return processos.filter((p) => !p.lido).length;
  }, [processos]);

  const totalSemAtribuicao = useMemo(
    () => processos.filter(ehSemAtribuicao).length,
    [processos]
  );

  const totalComPrazo = useMemo(() => processos.filter(temPrazo).length, [processos]);

  const totalDeOutros = useMemo(
    () => processos.filter((p) => ehAtribuidoAOutraPessoa(p, config?.usuarioSigla)).length,
    [processos, config?.usuarioSigla]
  );

  // Resumo do expediente
  const resumoHoje = useMemo(() => {
    const doDia = processos.filter((p) => ehHoje(p.detectadoEm));
    return {
      novos: doDia.length,
      meus: doDia.filter((p) => ehProcessoAtribuido(p, config?.usuarioSigla)).length,
    };
  }, [processos, config?.usuarioSigla]);

  // Filtra e ordena processos
  const processosFiltrados = useMemo(() => {
    return processos
      .filter((p) => {
        // Filtro de aba/categoria
        if (filtroTipo === 'nao_lidos' && p.lido) return false;
        if (filtroTipo === 'meus' && !ehProcessoAtribuido(p, config?.usuarioSigla)) return false;
        if (filtroTipo === 'sem_atribuicao' && !ehSemAtribuicao(p)) return false;
        if (filtroTipo === 'outros' && !ehAtribuidoAOutraPessoa(p, config?.usuarioSigla)) {
          return false;
        }
        if (filtroTipo === 'com_prazo' && !temPrazo(p)) return false;

        // Filtro de período
        if (periodoFiltro === 'hoje' && !ehHoje(p.detectadoEm)) return false;
        if (periodoFiltro === 'ontem' && !ehOntem(p.detectadoEm)) return false;

        // Filtro de Marcador
        if (marcadorFiltro) {
          if (
            !p.marcadores ||
            !p.marcadores.some(
              (m) => m.nome.trim().toLowerCase() === marcadorFiltro.trim().toLowerCase()
            )
          ) {
            return false;
          }
        }

        // Filtro de busca textual
        if (!termoBusca.trim()) return true;
        const termo = termoBusca.toLowerCase();
        const num = p.numero.toLowerCase();
        const assunto = (p.assunto || '').toLowerCase();
        const atribuicao = (p.atribuidoPara || '').toLowerCase();
        const marcadoresTexto = (p.marcadores || [])
          .map((m) => `${m.nome} ${m.texto || ''}`)
          .join(' ')
          .toLowerCase();

        return (
          num.includes(termo) ||
          assunto.includes(termo) ||
          atribuicao.includes(termo) ||
          marcadoresTexto.includes(termo)
        );
      })
      .sort((a, b) => new Date(b.detectadoEm).getTime() - new Date(a.detectadoEm).getTime());
  }, [
    processos,
    filtroTipo,
    periodoFiltro,
    marcadorFiltro,
    termoBusca,
    config?.usuarioSigla,
  ]);

  return {
    processos,
    config,
    setConfig,
    andamentos,
    setAndamentos,
    status,
    ultimaVerificacao,
    carregando,
    termoBusca,
    setTermoBusca,
    filtroTipo,
    setFiltroTipo,
    periodoFiltro,
    setPeriodoFiltro,
    marcadorFiltro,
    setMarcadorFiltro,
    exibindoConfig,
    setExibindoConfig,
    mensagemAviso,
    setMensagemAviso,
    idJanelaAtual,
    confirmandoLimpeza,
    semPermissaoDeHost,
    setSemPermissaoDeHost,
    todosMarcadores,
    totalMeus,
    totalNaoLidos,
    totalSemAtribuicao,
    totalComPrazo,
    totalDeOutros,
    resumoHoje,
    processosFiltrados,
    handleVerificarAgora,
    handleAbrirSei,
    handleMarcarLido,
    handleMarcarTodosLidos,
    handleLimparProcessos,
    handleSalvarConfig,
    handleTestarNotificacao,
    handleAbrirNaLateral,
    handleAlternarSom,
    alternarMarcadorRadar,
    alternarMarcadorNotificacao,
  };
};
