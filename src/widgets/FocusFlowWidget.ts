import { FocusWidgetProps } from './types';

const FocusFlowWidgetFallback = {
  updateSnapshot: (_props: FocusWidgetProps) => {
    // Web / unsupported environment no-op
  },
};

export default FocusFlowWidgetFallback;
