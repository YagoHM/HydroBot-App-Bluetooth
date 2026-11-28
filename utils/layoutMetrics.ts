// Cálculos de layout sem dependência de React, para poderem ser testados.

/**
 * Quanto o teclado cobre da área rolável. No Android com edge-to-edge a janela
 * não encolhe: o teclado se sobrepõe às abas (que já ocupam `tabBarHeight` na
 * base da tela) e ao conteúdo acima delas.
 *
 * `systemBarInset`: no Android 11+ o React Native informa a altura do teclado
 * já sem a barra de navegação (ime - systemBars, em ReactRootView). Como a
 * barra de abas inclui essa área, ela precisa ser somada de volta; sem isso a
 * base do campo em edição fica atrás do teclado.
 */
export function keyboardOverlap(
  keyboardHeight: number,
  tabBarHeight: number,
  systemBarInset = 0,
): number {
  if (!keyboardHeight || keyboardHeight <= 0) return 0;
  return Math.max(0, Math.round(keyboardHeight + systemBarInset - tabBarHeight));
}

export interface ScrollItem {
  /** Posição do item dentro do conteúdo rolável. */
  itemTop: number;
  itemHeight: number;
  /** Rolagem atual e altura visível do ScrollView (sem descontar o teclado). */
  scrollY: number;
  viewportHeight: number;
  overlap: number;
  margin?: number;
  /** Trecho que precisa aparecer quando o item inteiro não cabe (campo e Aplicar). */
  priorityTop?: number;
}

/**
 * Nova posição de rolagem para deixar o item (título, campo, Aplicar e erro)
 * visível acima do teclado, ou null se já estiver visível. Se o item for maior
 * que a área livre (fonte muito ampliada), mostra o máximo possível até a base
 * sem esconder o trecho prioritário (`priorityTop`); sem ele, alinha o topo.
 * O resto continua alcançável por rolagem.
 */
export function scrollTargetForItem({
  itemTop,
  itemHeight,
  scrollY,
  viewportHeight,
  overlap,
  margin = 12,
  priorityTop,
}: ScrollItem): number | null {
  const visible = Math.max(0, viewportHeight - overlap);
  const top = itemTop - margin;
  const bottom = itemTop + itemHeight + margin;
  if (bottom - top > visible) {
    const aligned =
      priorityTop === undefined ? top : Math.min(priorityTop - margin, bottom - visible);
    const target = Math.max(0, Math.round(aligned));
    return target === Math.round(scrollY) ? null : target;
  }
  if (top < scrollY) return Math.max(0, Math.round(top));
  if (bottom > scrollY + visible) return Math.max(0, Math.round(bottom - visible));
  return null;
}

/** A partir desta escala, linhas com várias colunas passam a ser empilhadas. */
export const LARGE_TEXT_SCALE = 1.3;

export function isLargeText(fontScale: number): boolean {
  return fontScale >= LARGE_TEXT_SCALE;
}

/** Largura estimada, com folga, do maior nome de aba ("Controle") em 12 sp na escala 1. */
const LONGEST_TAB_LABEL_WIDTH = 58;
/** Margens internas de cada aba. */
const TAB_HORIZONTAL_PADDING = 12;

/**
 * Maior escala de fonte em que os nomes das abas cabem inteiros na largura da
 * aba. Os nomes crescem junto com a fonte do sistema até esse limite.
 */
export function tabLabelMaxScale(windowWidth: number, tabCount: number): number {
  const available = windowWidth / tabCount - TAB_HORIZONTAL_PADDING;
  return Math.max(1, Math.floor((available / LONGEST_TAB_LABEL_WIDTH) * 100) / 100);
}

/**
 * Altura da barra de abas para a escala de fonte atual: ícone + rótulo
 * (12 sp, altura de linha 16 sp) + margens + área do sistema (insets).
 * Em escala 1 resulta nos 68 dp usados até aqui.
 */
export function tabBarHeight(fontScale: number, insetBottom: number): number {
  const scale = Math.max(1, fontScale || 1);
  return Math.ceil(52 + 16 * scale) + Math.max(0, insetBottom);
}
