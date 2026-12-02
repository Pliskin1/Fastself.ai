import type { Recipe } from '@fastself/core';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Body, Caption, GlassCard, Icon, LinkButton, PressScale, Text } from '@/components';
import { t } from '@/copy/sr';
import { font } from '@/theme/fonts';
import { color, layout } from '@/theme/tokens';

type Props = { recipe: Recipe; fit: string; open: boolean; onToggle: () => void; date: string };

/** An accordion card. Only a recipe that already passed `validateRecipe` on this device is given to it. */
export function RecipeCard({ recipe, fit, open, onToggle, date }: Props) {
  return (
    <GlassCard contentStyle={styles.card} testID={`recipe-${recipe.id}`}>
      <PressScale
        testID={`recipe-${recipe.id}-toggle`}
        accessibilityRole="button"
        accessibilityLabel={recipe.title}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={styles.head}
      >
        <View style={styles.headText}>
          <Text style={styles.title}>{recipe.title}</Text>
          <View style={styles.badge}>
            <Icon name="privacy" size={14} color={color.tealInk} />
            <Caption style={styles.fit}>{fit}</Caption>
          </View>
        </View>
        <Caption>{t('asistent.time', { n: recipe.timeMin })}</Caption>
        <View style={open ? styles.flip : undefined}>
          <Icon name="expand" size={16} />
        </View>
      </PressScale>
      {open ? (
        <View style={styles.body}>
          <Text variant="bodyStrong">{t('asistent.ingredients')}</Text>
          <Body tone="mist">{recipe.ingredients.join(', ')}</Body>
          <Text variant="bodyStrong">{t('asistent.steps')}</Text>
          {recipe.steps.map((step, i) => (
            <Body key={`${i}-${step}`} tone="mist">{`${i + 1}. ${step}`}</Body>
          ))}
          <LinkButton
            testID={`recipe-${recipe.id}-report`}
            label={t('asistent.reportRecipe')}
            onPress={() =>
              router.push({
                pathname: '/(sheets)/prijava-greske',
                params: { date, context: 'recipe', recipeId: recipe.id },
              } as Href)
            }
          />
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: layout.minHit },
  headText: { flex: 1, gap: 6 },
  title: { fontFamily: font.serifMedium, fontSize: 21, lineHeight: 30, color: color.paper },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fit: { flex: 1, color: color.tealInk },
  flip: { transform: [{ rotate: '180deg' }] },
  body: { gap: 8 },
});
