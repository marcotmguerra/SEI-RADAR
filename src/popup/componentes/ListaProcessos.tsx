import React, { useState } from 'react';
import { ehProcessoAtribuido } from '../../shared/radar';
import { EsqueletoProcessos } from './EsqueletoProcessos';
import { EstadoVazioProcessos } from './EstadoVazioProcessos';
import { CartaoProcesso } from './CartaoProcesso';
import type { AndamentoProcesso, ConfiguracaoExtensao, FiltroTipo, ProcessoSei } from '../../types';

interface ListaProcessosProps {
  carregando: boolean;
  totalProcessosSalvos: number;
  processosFiltrados: ProcessoSei[];
  config: ConfiguracaoExtensao | null;
  filtroTipo: FiltroTipo;
  andamentos: Record<string, AndamentoProcesso>;
  andamentoExpandido: string | null;
  andamentosCarregando: Set<string>;
  onVerificarAgora: () => void;
  onAcompanharTodosUnidade: () => void;
  onAbrirSei: (url: string) => void;
  onAlternarAndamento: (processo: ProcessoSei) => void;
  onRecarregarAndamento: (processo: ProcessoSei) => void;
  onMarcarLido: (numero: string, evento: React.MouseEvent) => void;
}

export const ListaProcessos: React.FC<ListaProcessosProps> = ({
  carregando,
  totalProcessosSalvos,
  processosFiltrados,
  config,
  filtroTipo,
  andamentos,
  andamentoExpandido,
  andamentosCarregando,
  onVerificarAgora,
  onAcompanharTodosUnidade,
  onAbrirSei,
  onAlternarAndamento,
  onRecarregarAndamento,
  onMarcarLido,
}) => {
  const [marcadorExpandido, setMarcadorExpandido] = useState<{
    numero: string;
    nome: string;
  } | null>(null);

  return (
    <main className="process-list">
      {carregando && totalProcessosSalvos === 0 ? (
        // Primeira leva ainda a caminho: cartões-fantasma dizem "vem processo aí" em
        // vez de afirmar, por um instante, que o radar está vazio.
        <EsqueletoProcessos />
      ) : processosFiltrados.length === 0 ? (
        <EstadoVazioProcessos
          semProcessosSalvos={totalProcessosSalvos === 0}
          config={config}
          filtroTipo={filtroTipo}
          carregando={carregando}
          onVerificarAgora={onVerificarAgora}
          onAcompanharTodosUnidade={onAcompanharTodosUnidade}
        />
      ) : (
        processosFiltrados.map((proc) => (
          <CartaoProcesso
            key={proc.numero}
            processo={proc}
            ehMeu={ehProcessoAtribuido(proc, config?.usuarioSigla)}
            andamento={andamentos[proc.numero]}
            andamentoAberto={andamentoExpandido === proc.numero}
            andamentoCarregando={andamentosCarregando.has(proc.numero)}
            marcadorExpandidoNome={
              marcadorExpandido?.numero === proc.numero ? marcadorExpandido.nome : null
            }
            onAbrirSei={onAbrirSei}
            onAlternarMarcador={(nome) =>
              setMarcadorExpandido(
                marcadorExpandido?.numero === proc.numero && marcadorExpandido?.nome === nome
                  ? null
                  : { numero: proc.numero, nome }
              )
            }
            onAlternarAndamento={() => onAlternarAndamento(proc)}
            onRecarregarAndamento={() => onRecarregarAndamento(proc)}
            onMarcarLido={(e) => onMarcarLido(proc.numero, e)}
          />
        ))
      )}
    </main>
  );
};
