import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { createWidget, type Widget } from 'expo-widgets';

import { FocusWidgetProps } from './types';

function FocusFlowIosWidget(props: FocusWidgetProps) {
  'widget';

  return (
    <VStack alignment="leading" spacing={6}>
      <HStack>
        <Text>FocusFlow</Text>
        <Spacer />
        <Text>{props.dateLabel}</Text>
      </HStack>

      <Text>
        {props.completedCount}/{props.totalCount} done · {props.pendingCount} left
      </Text>

      <Text>Focus: {props.focusStatus}</Text>

      {props.topTasks.length > 0 ? (
        <VStack alignment="leading" spacing={2}>
          {props.topTasks.slice(0, 3).map((task, idx) => (
            <Text key={String(idx)}>• {task}</Text>
          ))}
        </VStack>
      ) : (
        <Text>All caught up for today</Text>
      )}

      <Spacer />
      <Text>{props.nextReminder}</Text>
    </VStack>
  );
}

let widget: Pick<Widget<FocusWidgetProps>, 'updateSnapshot'>;

try {
  widget = createWidget<FocusWidgetProps>('FocusFlowWidget', FocusFlowIosWidget);
} catch {
  widget = { updateSnapshot: () => {} };
}

export default widget;
