import { isoDate, pl, type MealId } from '@fastself/core';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import {
  Body,
  Caption,
  Chip,
  GlassCard,
  Icon,
  PressScale,
  PrimaryButton,
  ScreenScroll,
  Segmented,
  SecondaryButton,
  Text,
  Title,
  useMotion,
} from '@/components';
import { t } from '@/copy/sr';
import { useDayPlan, useSettings, useToday } from '@/hooks';
import { color } from '@/theme/tokens';
import { ScreenHeader } from '@/features/profil/ScreenHeader';
import {
  buildSuggestInput,
  contextLine,
  contextTitle,
  defaultMeal,
  fitText,
  mealOptions,
  ownRecipes,
  pantryOptions,
  payloadJson,
  type Source,
} from './model';
import { RecipeCard } from './RecipeCard';
import { useSuggest } from './useSuggest';

const FORMS = ['one', 'few', 'many'] as const;
const pick = (n: number) => pl(n, [...FORMS]);

function Steps() {
  const items = ['asistent.ai.step1', 'asistent.ai.step2', 'asistent.ai.step3'];
  return (
    <View style={styles.steps} testID="ai-loading" accessibilityLiveRegion="polite">
      {items.map((key, i) => (
        <View key={key} style={[styles.step, i === 2 && styles.stepWait]}>
          {i === 0 ? <Icon name="check" size={16} color={color.tealInk} /> : <ActivityIndicator size="small" />}
          <Body style={styles.stepText}>{t(key)}</Body>
        </View>
      ))}
    </View>
  );
}

export function AsistentScreen() {
  const { enter } = useMotion();
  const today = useToday();
  const plan = useDayPlan();
  const settings = useSettings();
  const options = useMemo(() => mealOptions(plan), [plan]);
  const [source, setSource] = useState<Source>('ours');
  const [chosenMeal, setMeal] = useState<MealId>(() => defaultMeal(options));
  const meal = options.includes(chosenMeal) ? chosenMeal : defaultMeal(options);
  const [picked, setPicked] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [payloadOpen, setPayloadOpen] = useState(false);

  const pantry = useMemo(() => pantryOptions(plan, settings), [plan, settings]);
  const chosen = useMemo(() => pantry.map((p) => p.name).filter((name) => picked.includes(name)), [pantry, picked]);
  const { state, generate, reset } = useSuggest({ plan, settings, meal, ingredients: chosen });
  const ours = useMemo(() => ownRecipes(plan, settings, meal), [plan, settings, meal]);
  const fit = fitText(plan, settings);
  const date = isoDate(today);
  const input = buildSuggestInput(plan, settings, meal, chosen);

  // A new meal or a new source starts the AI part again, so an old answer never sits under another meal.
  useEffect(reset, [meal, reset]);

  const toggleIngredient = (name: string) =>
    setPicked((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));

  const recipeList = (list: typeof ours, prefix: string) =>
    list.map((recipe) => (
      <RecipeCard
        key={`${prefix}-${recipe.id}`}
        recipe={recipe}
        fit={fit}
        date={date}
        open={open === `${prefix}-${recipe.id}`}
        onToggle={() => setOpen((cur) => (cur === `${prefix}-${recipe.id}` ? null : `${prefix}-${recipe.id}`))}
      />
    ));

  const oursList = (
    <View style={styles.list} testID="list-ours">
      {ours.length > 0 ? (
        <Body tone="mist">{t(`asistent.ours.count.${pick(ours.length)}`, { n: ours.length })}</Body>
      ) : (
        <Body tone="mist">{t('asistent.ours.empty')}</Body>
      )}
      {recipeList(ours, 'ours')}
    </View>
  );

  return (
    <ScreenScroll testID="screen-asistent">
      <ScreenHeader title={t('asistent.title')} />
      <Animated.View entering={enter(0)} style={styles.section}>
        <GlassCard contentStyle={styles.card} testID="asistent-context">
          <Title>{contextTitle(plan)}</Title>
          <Body tone="mist">{contextLine(plan, settings)}</Body>
        </GlassCard>
        <Segmented
          testID="seg-source"
          value={source}
          onChange={setSource}
          items={[
            { key: 'ours', label: t('asistent.source.ours') },
            { key: 'ai', label: t('asistent.source.ai') },
          ]}
        />
        <Segmented
          testID="seg-meal"
          value={meal}
          onChange={setMeal}
          items={options.map((key) => ({ key, label: t(`asistent.meal.${key}`) }))}
        />
      </Animated.View>

      <Animated.View entering={enter(1)} style={styles.section}>
        {source === 'ours' ? oursList : null}
        {source === 'ai' ? (
          <>
            <Text variant="bodyStrong">{t('asistent.ai.pantry')}</Text>
            <View style={styles.chips} testID="pantry">
              {pantry.map(({ id, name }) => (
                <Chip
                  key={id}
                  testID={`chip-ing-${id}`}
                  variant="toggle"
                  label={name.charAt(0).toUpperCase() + name.slice(1)}
                  selected={picked.includes(name)}
                  onPress={() => toggleIngredient(name)}
                />
              ))}
            </View>
            <PressScale
              testID="btn-payload"
              accessibilityRole="button"
              accessibilityLabel={t('asistent.ai.payload')}
              accessibilityState={{ expanded: payloadOpen }}
              onPress={() => setPayloadOpen((v) => !v)}
              style={styles.disclosure}
            >
              <Text variant="bodyStrong" style={styles.flex}>
                {t('asistent.ai.payload')}
              </Text>
              <View style={payloadOpen ? styles.flip : undefined}>
                <Icon name="expand" size={16} />
              </View>
            </PressScale>
            {payloadOpen ? (
              <GlassCard contentStyle={styles.card} testID="payload">
                <Text style={styles.mono}>{payloadJson(input)}</Text>
                <Caption>{t('asistent.ai.payloadNote')}</Caption>
              </GlassCard>
            ) : null}

            {state.phase === 'input' ? (
              <PrimaryButton testID="btn-generate" label={t('asistent.ai.generate')} onPress={generate} />
            ) : null}
            {state.phase === 'loading' ? <Steps /> : null}
            {state.phase === 'done' ? (
              <View style={styles.list} testID="list-ai">
                {state.recipes.length > 0 ? (
                  <Title>{t(`asistent.ai.passed.${pick(state.recipes.length)}`, { n: state.recipes.length })}</Title>
                ) : (
                  <Body tone="mist">{t('asistent.ai.none')}</Body>
                )}
                {recipeList(state.recipes, 'ai')}
                {state.rejected > 0 ? (
                  <Caption testID="ai-rejected">{t('asistent.ai.rejectedCount', { n: state.rejected })}</Caption>
                ) : null}
                <SecondaryButton testID="btn-ai-again" label={t('asistent.ai.again')} onPress={reset} />
              </View>
            ) : null}
            {state.phase === 'error' ? (
              <View style={styles.list}>
                <Body testID="ai-error">
                  {t(state.error === 'rate_limited' ? 'asistent.ai.limit' : 'asistent.ai.error')}
                </Body>
                {oursList}
                <SecondaryButton testID="btn-ai-again" label={t('asistent.ai.again')} onPress={reset} />
              </View>
            ) : null}
          </>
        ) : null}
        <Caption>{t('asistent.footer')}</Caption>
      </Animated.View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  section: { gap: 14 },
  card: { padding: 16, gap: 8 },
  list: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  disclosure: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  flex: { flex: 1 },
  flip: { transform: [{ rotate: '180deg' }] },
  mono: {
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 13,
    lineHeight: 19,
    color: color.mist,
  },
  steps: { gap: 10 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepWait: { opacity: 0.5 },
  stepText: { flex: 1 },
});
