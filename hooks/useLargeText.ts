import { useWindowDimensions } from 'react-native';
import { isLargeText } from '../utils/layoutMetrics';

/** true quando a fonte do sistema pede o layout empilhado (menos colunas). */
export function useLargeText(): boolean {
  return isLargeText(useWindowDimensions().fontScale);
}
