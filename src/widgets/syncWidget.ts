import { Platform } from 'react-native';

import FocusFlowWidget from './FocusFlowWidget';
import { FocusWidgetProps } from './types';

export function syncHomeScreenWidget(props: FocusWidgetProps): void {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    FocusFlowWidget.updateSnapshot(props);
  } catch {
    // Graceful no-op when running inside Expo Go without native widget extension
  }
}
