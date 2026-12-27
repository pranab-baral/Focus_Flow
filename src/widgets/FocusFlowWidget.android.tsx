import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import { createWidget, type Widget } from 'expo-widgets';

import { FocusWidgetProps } from './types';

function FocusFlowAndroidWidget(props: FocusWidgetProps) {
  'widget';

  return (
    <Column>
      <Row>
        <Text>FocusFlow · {props.dateLabel}</Text>
      </Row>
      <Text>
        {props.completedCount}/{props.totalCount} done · {props.pendingCount} left
      </Text>
      <Text>Focus: {props.focusStatus}</Text>
      {props.topTasks.length > 0 ? (
        <Column>
          {props.topTasks.slice(0, 3).map((task, idx) => (
            <Text key={String(idx)}>• {task}</Text>
          ))}
        </Column>
      ) : (
        <Text>All caught up for today</Text>
      )}
      <Text>{props.nextReminder}</Text>
    </Column>
  );
}

let widget: Pick<Widget<FocusWidgetProps>, 'updateSnapshot'>;

try {
  widget = createWidget<FocusWidgetProps>('FocusFlowWidget', FocusFlowAndroidWidget);
} catch {
  widget = { updateSnapshot: () => {} };
}

export default widget;
