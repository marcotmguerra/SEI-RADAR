import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  ehAbaDoSei,
  ehOrigemSuportada,
  obterPadraoOrigem,
  solicitarPermissaoParaUrl,
} from './permissoes';

describe('ehOrigemSuportada', () => {
  it('aceita domínios institucionais brasileiros que hospedam o SEI', () => {
    expect(ehOrigemSuportada('https://www.sei.mg.gov.br/sei/controlador.php')).toBe(true);
    expect(ehOrigemSuportada('https://sei.trf1.jus.br/sei/controlador.php')).toBe(true);
    expect(ehOrigemSuportada('https://sei.camara.leg.br/sei/controlador.php')).toBe(true);
    expect(ehOrigemSuportada('https://sei.mpmg.mp.br/sei/controlador.php')).toBe(true);
    expect(ehOrigemSuportada('https://sei.defensoria.def.br/sei/controlador.php')).toBe(true);
  });

  it('rejeita domínios fora da lista institucional suportada', () => {
    expect(ehOrigemSuportada('https://exemplo.com/sei')).toBe(false);
    expect(ehOrigemSuportada('https://gov.br.exemplo.com/sei')).toBe(false);
    expect(ehOrigemSuportada('não é uma url')).toBe(false);
  });
});

describe('obterPadraoOrigem', () => {
  it('converte a URL completa no padrão de origem para chrome.permissions', () => {
    expect(obterPadraoOrigem('https://www.sei.mg.gov.br/sei/controlador.php?acao=x')).toBe(
      'https://www.sei.mg.gov.br/*'
    );
    expect(obterPadraoOrigem('não é uma url')).toBeNull();
  });
});

describe('solicitarPermissaoParaUrl', () => {
  afterEach(() => {
    delete (globalThis as any).chrome;
    vi.restoreAllMocks();
  });

  it('não chama chrome.permissions quando o domínio não é institucional suportado', async () => {
    const contains = vi.fn();
    const request = vi.fn();
    (globalThis as any).chrome = { permissions: { contains, request } };

    const resultado = await solicitarPermissaoParaUrl('https://exemplo.com/sei');

    expect(resultado).toBe(false);
    expect(contains).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
  });

  it('solicita a permissão apenas para a origem específica de um domínio suportado', async () => {
    const contains = vi.fn().mockResolvedValue(false);
    const request = vi.fn().mockResolvedValue(true);
    (globalThis as any).chrome = { permissions: { contains, request } };

    const resultado = await solicitarPermissaoParaUrl('https://www.sei.mg.gov.br/sei/controlador.php');

    expect(resultado).toBe(true);
    expect(request).toHaveBeenCalledWith({ origins: ['https://www.sei.mg.gov.br/*'] });
  });
});

describe('ehAbaDoSei', () => {
  const urlControle = 'https://www.sei.mg.gov.br/sei/controlador.php?acao=procedimento_controlar';

  it('retorna true quando a aba tem a mesma origem da URL configurada', () => {
    expect(
      ehAbaDoSei('https://www.sei.mg.gov.br/sei/controlador.php?acao=procedimento_trabalhar', urlControle)
    ).toBe(true);
    expect(ehAbaDoSei('https://www.sei.mg.gov.br/outra-rota', urlControle)).toBe(true);
  });

  it('retorna false para outro domínio mesmo contendo "sei" no caminho ou na busca', () => {
    expect(ehAbaDoSei('https://www.google.com/search?q=sei', urlControle)).toBe(false);
    expect(ehAbaDoSei('https://seiko.com.br/relogios', urlControle)).toBe(false);
  });

  it('retorna false para subdomínio diferente', () => {
    expect(ehAbaDoSei('https://outro.mg.gov.br/sei/controlador.php', urlControle)).toBe(false);
    expect(ehAbaDoSei('https://sei.mg.gov.br/sei/controlador.php', urlControle)).toBe(false);
  });

  it('retorna false quando alguma das URLs é inválida', () => {
    expect(ehAbaDoSei('não é uma url', urlControle)).toBe(false);
    expect(ehAbaDoSei('https://www.sei.mg.gov.br/sei', 'url-invalida')).toBe(false);
    expect(ehAbaDoSei('', urlControle)).toBe(false);
  });
});
