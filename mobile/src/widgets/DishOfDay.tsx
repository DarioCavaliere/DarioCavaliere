/* "Dish of the day" Home Screen widget (iPhone). The app fills its timeline (src/widgets/sync.ts): one entry per day,
   the same dish as on Home, with the photo copied into the folder the widget can read.
   Everything the widget draws must be inside the function below: it runs on its own, outside the app. */
import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { background, clipShape, containerBackground, font, foregroundStyle, frame, lineLimit, padding, resizable, aspectRatio, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type DishProps = { id: string; title: string; meta: string; photo: string };

const DishOfDay = (props: DishProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  const bg = dark ? '#1f1a33' : '#fffdf8', ink = dark ? '#f6f1ff' : '#161616', muted = dark ? '#cfc6e6' : '#3b3346';
  const url = props.id ? 'daddolo://recipe/' + props.id : 'daddolo://';
  const label = (
    <Text modifiers={[font({ size: 9, weight: 'heavy', design: 'rounded' }), foregroundStyle('#161616'), padding({ horizontal: 7, vertical: 3 }), background('#d8f26e'), clipShape('capsule')]}>
      DISH OF THE DAY
    </Text>
  );
  if (!props.id) {
    return (
      <VStack spacing={6} modifiers={[containerBackground(bg, 'widget'), widgetURL(url)]}>
        {label}
        <Text modifiers={[font({ size: 14, weight: 'heavy', design: 'rounded' }), foregroundStyle(ink)]}>{'Open Daddolo to see today’s dish'}</Text>
      </VStack>
    );
  }
  const photo = props.photo
    ? <Image uiImage={props.photo} modifiers={[resizable(), aspectRatio({ contentMode: 'fill' })]} />
    : <Text modifiers={[font({ size: 28 })]}>🍽️</Text>;
  if (env.widgetFamily === 'systemMedium') {
    return (
      <HStack spacing={12} modifiers={[containerBackground(bg, 'widget'), widgetURL(url)]}>
        <VStack modifiers={[frame({ width: 124, height: 124 }), clipShape('roundedRectangle', 18)]}>{photo}</VStack>
        <VStack alignment="leading" spacing={6}>
          {label}
          <Text modifiers={[font({ size: 17, weight: 'heavy', design: 'rounded' }), foregroundStyle(ink), lineLimit(3)]}>{props.title}</Text>
          <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(muted), lineLimit(1)]}>{props.meta}</Text>
          <Spacer />
        </VStack>
        <Spacer />
      </HStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={6} modifiers={[containerBackground(bg, 'widget'), widgetURL(url)]}>
      <VStack modifiers={[frame({ maxWidth: 1000, minHeight: 72, maxHeight: 84 }), clipShape('roundedRectangle', 14)]}>{photo}</VStack>
      {label}
      <Text modifiers={[font({ size: 13, weight: 'heavy', design: 'rounded' }), foregroundStyle(ink), lineLimit(2)]}>{props.title}</Text>
    </VStack>
  );
};

export default createWidget<DishProps>('DishOfDay', DishOfDay, { id: '', title: '', meta: '', photo: '' });
