import { useEffect } from 'react'
import { View, useWindowDimensions } from 'react-native'
import Animated, { Easing, cancelAnimation, interpolate, runOnJS, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'
import { T } from './kit'

const Drawn = Animated.createAnimatedComponent(Path)

/** The logo draws itself on the same night the system splash screen ends on, then opens like a door. About one second. */
export function Intro({ onDone }: { onDone: () => void }) {
  const { width } = useWindowDimensions(), still = useReducedMotion(), size = Math.min(width * 0.34, 150)
  const line = useSharedValue(0), out = useSharedValue(0)
  useEffect(() => {
    line.value = withTiming(1, { duration: still ? 0 : 720, easing: Easing.out(Easing.cubic) })
    out.value = withDelay(still ? 200 : 880, withTiming(1, { duration: 300 }, (ok) => { if (ok) runOnJS(onDone)() }))
    return () => { cancelAnimation(line); cancelAnimation(out) }
  }, [line, onDone, out, still])
  const outer = useAnimatedProps(() => ({ strokeDashoffset: 68 * (1 - line.value) })), inner = useAnimatedProps(() => ({ strokeDashoffset: 17 * (1 - line.value) }))
  const word = useAnimatedStyle(() => ({ opacity: interpolate(line.value, [0.45, 1], [0, 1]), transform: [{ translateY: interpolate(line.value, [0.45, 1], [10, 0], 'clamp') }] }))
  const veil = useAnimatedStyle(() => ({ opacity: 1 - out.value })), mark = useAnimatedStyle(() => ({ transform: [{ scale: 1 + out.value * (still ? 0 : 0.5) }] }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', inset: 0, backgroundColor: '#080a14', alignItems: 'center', justifyContent: 'center' }, veil]}>
      <Animated.View style={mark}><Svg width={size} height={size} viewBox="0 0 32 32">
        <Drawn animatedProps={outer} d="M16 4 28 16 16 28 4 16Z" fill="none" stroke="#dcc189" strokeWidth={1.3} strokeLinejoin="round" strokeDasharray={[68, 68]} />
        <Drawn animatedProps={inner} d="M10 10 22 22" fill="none" stroke="#dcc189" strokeWidth={1.3} strokeLinecap="round" strokeDasharray={[17, 17]} />
        <Drawn animatedProps={inner} d="M22 10 10 22" fill="none" stroke="#dcc189" strokeWidth={1.3} strokeLinecap="round" strokeDasharray={[17, 17]} />
      </Svg></Animated.View>
      <Animated.View style={word}><T size="h1" color="#f5f3ef" style={{ marginTop: 18, fontFamily: 'Marcellus_400Regular' }}>consultASTRO</T></Animated.View>
      <View style={{ height: 40 }} />
    </Animated.View>
  )
}
