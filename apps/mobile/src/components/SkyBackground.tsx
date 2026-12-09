import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop, Circle } from 'react-native-svg';
import {
  cityOf,
  horizonGlowOpacity,
  moonPath,
  moonPhase,
  skyColors,
  starsOpacity,
  sunAltitude,
  toDayNum,
  type CityId,
} from '@fastself/core';
import { useMotion } from './useMotion';

const STAR_COUNT = 54;
const STAR_AREA = 540;

function makeStars(width: number) {
  let seed = 7;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: STAR_COUNT }, () => ({
    x: next() * width,
    y: next() * STAR_AREA,
    size: 1 + next() * 1.6,
    base: 0.35 + next() * 0.6,
    period: 2200 + next() * 3400,
  }));
}

type Sky = { top: string; mid: string; bottom: string; glow: number; stars: number; phase: number; alt: number };

function skyAt(now: Date, city: CityId, demoHour: number | null): Sky {
  const n = toDayNum(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const minutes = demoHour === null ? now.getHours() * 60 + now.getMinutes() : demoHour * 60;
  const { lat, lng } = cityOf(city);
  const { alt, morning } = sunAltitude(n, minutes, lat, lng);
  const [top, mid, bottom] = skyColors(alt, morning);
  return {
    top,
    mid,
    bottom,
    glow: horizonGlowOpacity(alt),
    stars: starsOpacity(alt),
    phase: moonPhase(n).phase,
    alt,
  };
}

type StarData = { x: number; y: number; size: number; base: number; period: number };

const GROUPS = 6;

/**
 * One twinkle animation per group of stars instead of one per star: 6 animated views per sky instead of 54, so the
 * tabs (each has its own sky) do not run hundreds of endless animations while the user scrolls.
 */
const StarGroup = memo(function StarGroup({
  stars,
  period,
  animate,
}: {
  stars: StarData[];
  period: number;
  animate: boolean;
}) {
  const o = useSharedValue(1);
  useEffect(() => {
    if (!animate) {
      o.value = 1;
      return;
    }
    o.value = withRepeat(
      withSequence(
        withTiming(0.35, { duration: period / 2, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: period / 2, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
    return () => cancelAnimation(o);
  }, [animate, period, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: s.size,
            backgroundColor: '#fff',
            opacity: s.base,
          }}
        />
      ))}
    </Animated.View>
  );
});

/**
 * One gradient with its horizon glow. A new layer mounts transparent on top and fades in once; the ones below stay
 * opaque. Resetting a shared opacity instead showed the older sky for a frame, before React committed the new one.
 */
const GradientLayer = memo(function GradientLayer({
  sky,
  fadeIn,
  duration,
}: {
  sky: Sky;
  fadeIn: boolean;
  duration: number;
}) {
  const o = useSharedValue(fadeIn ? 0 : 1);
  useEffect(() => {
    o.value = withTiming(1, { duration });
  }, [duration, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View testID="sky-layer" style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient
        colors={[sky.top, sky.mid, sky.bottom]}
        locations={[0, 0.58, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg style={styles.glow} width="100%" height={320}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="100%" rx="60%" ry="100%">
            <Stop offset="0" stopColor={sky.bottom} stopOpacity={sky.glow} />
            <Stop offset="1" stopColor={sky.bottom} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx="50%" cy="100%" rx="70%" ry="100%" fill="url(#glow)" />
      </Svg>
    </Animated.View>
  );
});

/** Three, not two: in the demo the previous fade may still be running, so one finished layer stays underneath. */
const MAX_LAYERS = 3;

type Props = {
  /** Welcome screen only: the day runs 0 to 24 h over 20 s, looped. */
  demoCycle?: boolean;
  /** The moon, top right. Off on screens with a header there: it covered titles and header buttons. */
  moon?: boolean;
  /** Overlay used on push screens and sheets. */
  dim?: boolean;
  width?: number;
  city?: CityId;
};

export function SkyBackground({
  demoCycle = false,
  moon = false,
  dim = false,
  width = 390,
  city = 'podgorica',
}: Props) {
  const { reduced } = useMotion();
  const [tick, setTick] = useState(() => Date.now());
  const [demoHour, setDemoHour] = useState(0);

  useEffect(() => {
    if (demoCycle && reduced) {
      setDemoHour(19);
      return;
    }
    if (demoCycle) {
      const start = Date.now();
      const id = setInterval(() => setDemoHour((((Date.now() - start) / 20000) * 24) % 24), 400);
      return () => clearInterval(id);
    }
    const update = () => setTick(Date.now());
    const id = setInterval(update, 60000);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && update());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [demoCycle, reduced]);

  const target = useMemo(
    () => skyAt(new Date(tick), city, demoCycle ? demoHour : null),
    [tick, city, demoCycle, demoHour],
  );
  const duration = reduced ? 0 : demoCycle ? 400 : 1600;
  const [layers, setLayers] = useState(() => [{ id: 0, sky: target }]);

  useEffect(() => {
    setLayers((l) => {
      const top = l[l.length - 1]!;
      return top.sky === target ? l : [...l, { id: top.id + 1, sky: target }].slice(-MAX_LAYERS);
    });
  }, [target]);

  const moonVisible = moon && target.alt < -4;
  const starsFade = useSharedValue(target.stars);
  const moonFade = useSharedValue(moonVisible ? 1 : 0);

  useEffect(() => {
    starsFade.value = withTiming(target.stars, { duration });
    moonFade.value = withTiming(moonVisible ? 1 : 0, { duration });
  }, [target.stars, moonVisible, duration, starsFade, moonFade]);

  const starsStyle = useAnimatedStyle(() => ({ opacity: starsFade.value }));
  const moonStyle = useAnimatedStyle(() => ({ opacity: moonFade.value }));
  const groups = useMemo(() => {
    const stars = makeStars(width);
    return Array.from({ length: GROUPS }, (_, g) => ({
      stars: stars.filter((_, i) => i % GROUPS === g),
      period: 2600 + g * 650,
    }));
  }, [width]);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {layers.map((layer) => (
        <GradientLayer key={layer.id} sky={layer.sky} fadeIn={layer.id > 0} duration={duration} />
      ))}
      <Animated.View testID="sky-stars" style={[StyleSheet.absoluteFill, starsStyle]}>
        {groups.map((group, g) => (
          <StarGroup key={g} stars={group.stars} period={group.period} animate={!reduced} />
        ))}
      </Animated.View>
      {moon ? (
        <Animated.View testID="sky-moon" style={[styles.moon, moonStyle]}>
          <Svg width={60} height={60} viewBox="0 0 60 60">
            <Circle cx={30} cy={30} r={29} fill="rgba(233,238,255,0.10)" />
            <Path d={moonPath(target.phase, 30, 30, 24)} fill="rgba(233,238,255,0.92)" />
          </Svg>
        </Animated.View>
      ) : null}
      {dim ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(2,3,12,0.32)' }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  moon: { position: 'absolute', right: 30, top: 64 },
});
