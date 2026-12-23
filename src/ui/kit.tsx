import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { ArrowLeft, CloudOff, X } from '@/ui/icons'
import { useEffect, useState, type ReactNode, type Ref } from 'react'
import { ActivityIndicator, Modal, Platform, Pressable, RefreshControl, ScrollView, Text as RNText, TextInput, View, useWindowDimensions, type PressableProps, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native'
import { KeyboardAwareScrollView, KeyboardProvider } from 'react-native-keyboard-controller'
import Animated, { FadeIn, FadeInDown, FadeOut, SlideInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { create } from 'zustand'
import { isOffline, message } from '@/lib/api'
import { STATUS } from '@/lib/format'
import { useSettings, useT } from '@/lib/settings'
import { GUTTER, fonts, useTheme } from './theme'

export const tap = (kind: 'light' | 'good' | 'bad' = 'light') => {
  if (Platform.OS === 'web') return
  ;(kind === 'light' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) : Haptics.notificationAsync(kind === 'good' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error)).catch(() => {})
}

// ---------------------------------------------------------------- type

const SIZES = { hero: [32, 39], h1: [27, 34], h2: [21, 28], h3: [18, 25], body: [16, 24], small: [14, 20], tiny: [12.5, 17] } as const
type TProps = TextProps & { size?: keyof typeof SIZES; color?: string; bold?: boolean; center?: boolean; sans?: boolean }

/** Headings use the display face; Devanagari gets its own, because Marcellus has no Hindi letters. */
export function T({ size = 'body', color, bold, center, sans, style, ...rest }: TProps) {
  const c = useTheme(), hi = useSettings((s) => s.lang === 'hi')
  const title = !sans && (size === 'hero' || size === 'h1' || size === 'h2' || size === 'h3')
  const [fontSize, lineHeight] = SIZES[size]
  const base: TextStyle = { fontFamily: title ? (hi ? fonts.displayHi : fonts.display) : bold ? fonts.strong : fonts.body, fontSize, lineHeight: hi ? lineHeight * 1.12 : lineHeight, color: color ?? c.text, textAlign: center ? 'center' : undefined }
  return <RNText maxFontSizeMultiplier={1.5} accessibilityRole={title ? 'header' : undefined} {...rest} style={[base, style]} />
}

// ---------------------------------------------------------------- pressables

const Pressed = Animated.createAnimatedComponent(Pressable)
export function Tap({ children, style, onPress, haptic = true, scale = 0.97, ...rest }: Omit<PressableProps, 'style' | 'children'> & { children: ReactNode; style?: StyleProp<ViewStyle>; haptic?: boolean; scale?: number }) {
  const down = useSharedValue(0), still = useReducedMotion()
  const a = useAnimatedStyle(() => ({ transform: [{ scale: still ? 1 : 1 - down.value * (1 - scale) }] }))
  return (
    <Pressed accessibilityRole="button" {...rest} onPressIn={() => { down.value = withTiming(1, { duration: 90 }) }} onPressOut={() => { down.value = withTiming(0, { duration: 180 }) }}
      onPress={(e) => { if (haptic) tap(); onPress?.(e) }} style={[style, a]}>{children}</Pressed>
  )
}

type Kind = 'main' | 'gold' | 'line' | 'danger' | 'text'
export function Button({ title, onPress, kind = 'main', busy, disabled, icon, small, style, label }: { title: string; onPress?: () => void; kind?: Kind; busy?: boolean; disabled?: boolean; icon?: ReactNode; small?: boolean; style?: StyleProp<ViewStyle>; label?: string }) {
  const c = useTheme(), off = disabled || busy
  const ink = kind === 'main' ? '#fff' : kind === 'gold' ? c.goldText : kind === 'danger' ? c.rose : kind === 'text' ? c.gold : c.text
  return (
    <Tap onPress={onPress} disabled={off} accessibilityLabel={label ?? title} accessibilityState={{ disabled: !!off, busy: !!busy }} hitSlop={small ? 4 : 0} testID={`button-${title}`}
      style={[{ minHeight: small ? 40 : 52, borderRadius: 26, overflow: 'hidden', justifyContent: 'center', opacity: off ? 0.55 : 1, borderWidth: kind === 'line' || kind === 'danger' ? 1 : 0, borderColor: kind === 'danger' ? c.rose : c.edge, backgroundColor: kind === 'main' ? c.violet : 'transparent' }, style]}>
      {kind === 'gold' && <LinearGradient colors={c.isDark ? [c.goldTop, c.gold] : ['#2b2675', '#1f1b5e']} style={{ position: 'absolute', inset: 0 }} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: small ? 16 : 22, paddingVertical: 6 }}>
        {busy ? <ActivityIndicator size="small" color={ink} /> : icon}
        <T bold size={small ? 'small' : 'body'} color={ink} center style={{ flexShrink: 1, top: 1.5 }}>{title}</T>
      </View>
    </Tap>
  )
}

export function Chip({ label, on, onPress, disabled }: { label: string; on?: boolean; onPress: () => void; disabled?: boolean }) {
  const c = useTheme()
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityState={{ selected: !!on, disabled: !!disabled }} accessibilityLabel={label} testID={`chip-${label}`} hitSlop={4}
      style={{ minHeight: 42, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 21, borderWidth: 1, borderColor: on ? c.violet : c.line, backgroundColor: on ? c.violet : c.ink }}>
      <T size="small" bold={on} color={on ? '#fff' : c.text} style={{ top: 1 }}>{label}</T>
    </Tap>
  )
}
export function Chips({ children, bleed }: { children: ReactNode; bleed?: boolean }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: bleed ? -GUTTER : 0, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: bleed ? GUTTER : 0, paddingVertical: 2 }}>{children}</ScrollView>
}

// ---------------------------------------------------------------- surfaces

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const c = useTheme()
  const s: StyleProp<ViewStyle> = [{ backgroundColor: c.ink, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 18 }, style]
  return onPress ? <Tap onPress={onPress} style={s} accessibilityLabel={label} scale={0.985}>{children}</Tap> : <View style={s}>{children}</View>
}
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>

export function Line({ label, value }: { label: string; value: ReactNode }) {
  const c = useTheme()
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: c.line }}>
      <T color={c.haze} style={{ flexShrink: 0, maxWidth: '45%' }}>{label}</T>
      {typeof value === 'string' || typeof value === 'number' ? <T bold style={{ flex: 1, textAlign: 'right' }}>{value}</T> : value}
    </View>
  )
}

export function Status({ value }: { value: string }) {
  const c = useTheme(), hi = useSettings((s) => s.lang === 'hi')
  const [en, h, tone] = STATUS[value] ?? [value, value, 'calm']
  const ink = { good: c.leaf, bad: c.rose, wait: c.gold, calm: c.haze }[tone]
  return <View style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: ink, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 }}><T size="tiny" bold color={ink}>{hi ? h : en}</T></View>
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  const c = useTheme()
  return (
    <View style={{ marginTop: 36 }}>
      <Row style={{ justifyContent: 'space-between', marginBottom: 14 }}>
        <T size="h2" style={{ flex: 1 }}>{title}</T>
        {action && <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button"><T size="small" bold color={c.gold}>{action}</T></Pressable>}
      </Row>
      {children}
    </View>
  )
}

export function Skeleton({ height = 20, width = '100%', radius = 12, style }: { height?: number; width?: number | `${number}%`; radius?: number; style?: StyleProp<ViewStyle> }) {
  const c = useTheme(), v = useSharedValue(0.45), still = useReducedMotion()
  useEffect(() => { if (!still) v.value = withRepeat(withTiming(1, { duration: 800 }), -1, true) }, [still, v])
  const a = useAnimatedStyle(() => ({ opacity: v.value }))
  return <Animated.View accessible={false} style={[{ height, width, borderRadius: radius, backgroundColor: c.dusk }, a, style]} />
}
export const Loading = ({ rows = 3 }: { rows?: number }) => <View accessibilityLabel="Loading" style={{ gap: 14, marginTop: 8 }}>{Array.from({ length: rows }, (_, i) => <Skeleton key={i} height={104} radius={18} />)}</View>

export function Empty({ art, title, text, action, onAction }: { art?: ReactNode; title: string; text?: string; action?: string; onAction?: () => void }) {
  const c = useTheme()
  return (
    <Animated.View entering={FadeIn} style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 12, gap: 8 }}>
      {art && <View style={{ marginBottom: 12 }}>{art}</View>}
      <T size="h2" center>{title}</T>
      {text && <T color={c.haze} center>{text}</T>}
      {action && <Button title={action} onPress={onAction} style={{ marginTop: 14, minWidth: 200 }} />}
    </Animated.View>
  )
}

export function Problem({ error, retry }: { error: unknown; retry?: () => void }) {
  const t = useT(), c = useTheme()
  return <Empty art={isOffline(error) ? <CloudOff size={44} color={c.haze} strokeWidth={1.4} /> : undefined} title={isOffline(error) ? t('You are offline', 'आप ऑफ़लाइन हैं') : t('This could not be loaded', 'यह लोड नहीं हो सका')} text={message(error)} action={retry && t('Try again', 'फिर कोशिश करें')} onAction={retry} />
}

/** Shows what a query holds: saved data first, even when the newest attempt failed. */
export function Load<D>({ q, rows, empty, children }: { q: { data?: D; isPending: boolean; error: unknown; refetch: () => unknown }; rows?: number; empty?: ReactNode; children: (d: D) => ReactNode }) {
  if (q.data !== undefined) return <>{empty && Array.isArray(q.data) && !q.data.length ? empty : children(q.data)}</>
  if (q.error) return <Problem error={q.error} retry={() => q.refetch()} />
  return <Loading rows={rows} />
}

// ---------------------------------------------------------------- screens

export function BackButton({ close }: { close?: boolean }) {
  const c = useTheme(), t = useT(), Icon = close ? X : ArrowLeft
  return <Tap accessibilityLabel={close ? t('Close', 'बंद करें') : t('Back', 'वापस')} testID="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ width: 46, height: 46, marginLeft: -12, alignItems: 'center', justifyContent: 'center' }}><Icon size={24} color={c.text} strokeWidth={1.7} /></Tap>
}

/** A scrolling page with its title, safe areas, keyboard handling and pull to refresh. */
export function Screen({ title, back, right, children, refresh, footer, tab, sky }: { title?: string; back?: boolean; right?: ReactNode; children: ReactNode; refresh?: () => Promise<unknown>; footer?: ReactNode; tab?: boolean; sky?: boolean }) {
  const c = useTheme(), edge = useSafeAreaInsets(), { width } = useWindowDimensions()
  const [pulling, setPulling] = useState(false)
  const pull = async () => { setPulling(true); tap(); try { await refresh?.() } finally { setPulling(false) } }
  const side = Math.max(GUTTER, (width - 680) / 2) // tablets keep a readable column
  return (
    <View style={{ flex: 1, backgroundColor: c.night }}>
      {sky && <LinearGradient colors={[c.skyA, c.skyB, c.night]} locations={[0, 0.5, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420 }} />}
      {(back || title || right) && <View style={{ paddingTop: edge.top + 6, paddingHorizontal: side, paddingBottom: 6 }}>
        <Row style={{ minHeight: 46 }}>{back && <BackButton />}{title ? <T size={back ? 'h2' : 'h1'} numberOfLines={2} style={{ flex: 1 }}>{title}</T> : <View style={{ flex: 1 }} />}{right}</Row>
      </View>}
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" showsVerticalScrollIndicator={false}
        refreshControl={refresh ? <RefreshControl refreshing={pulling} onRefresh={pull} tintColor={c.gold} colors={[c.violet]} progressViewOffset={title ? 0 : edge.top} /> : undefined}
        contentContainerStyle={{ paddingHorizontal: side, paddingTop: title || back || right ? 10 : edge.top + 10, paddingBottom: footer ? 24 : tab ? 32 : edge.bottom + 32 }}>{children}</KeyboardAwareScrollView>
      {footer && <View style={{ paddingHorizontal: side, paddingTop: 12, paddingBottom: Math.max(edge.bottom, 14), borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.ink }}>{footer}</View>}
    </View>
  )
}

// ---------------------------------------------------------------- forms

export function Field({ label, error, hint, right, style, ref, ...rest }: TextInputProps & { ref?: Ref<React.ComponentRef<typeof TextInput>>; label: string; error?: string; hint?: string; right?: ReactNode }) {
  const c = useTheme(), [focus, setFocus] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      <T size="small" bold color={c.haze}>{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: error ? c.rose : focus ? c.iris : c.edge, borderRadius: 14, backgroundColor: c.isDark ? '#0b0f1f' : '#fff' }}>
        <TextInput ref={ref} accessibilityLabel={label} accessibilityHint={error} testID={`field-${label}`} placeholderTextColor={c.isDark ? '#7b82a6' : '#6a7096'} maxFontSizeMultiplier={1.4} selectionColor={c.iris} {...rest}
          onFocus={(e) => { setFocus(true); rest.onFocus?.(e) }} onBlur={(e) => { setFocus(false); rest.onBlur?.(e) }}
          style={[{ flex: 1, minWidth: 0, minHeight: rest.multiline ? 118 : 52, paddingHorizontal: 15, paddingVertical: 12, color: c.text, fontFamily: fonts.body, fontSize: 16.5, textAlignVertical: rest.multiline ? 'top' : 'center' }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object), style]} />
        {right}
      </View>
      {error ? <T size="small" color={c.rose} accessibilityLiveRegion="polite">{error}</T> : hint ? <T size="small" color={c.haze}>{hint}</T> : null}
    </View>
  )
}

// ---------------------------------------------------------------- sheets and toasts

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const c = useTheme(), t = useT(), edge = useSafeAreaInsets(), { height } = useWindowDimensions()
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardProvider>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable accessibilityLabel={t('Close', 'बंद करें')} onPress={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(4,5,12,.66)' }} />
          <Animated.View entering={SlideInDown.duration(260)} accessibilityViewIsModal style={{ backgroundColor: c.ink, borderTopLeftRadius: 26, borderTopRightRadius: 26, maxHeight: height * 0.88, width: '100%', maxWidth: 680, alignSelf: 'center' }}>
            <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.edge, marginTop: 10 }} />
            <Row style={{ paddingHorizontal: GUTTER, paddingTop: 8 }}><T size="h2" style={{ flex: 1 }}>{title}</T><Tap accessibilityLabel={t('Close', 'बंद करें')} onPress={onClose} style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center', marginRight: -12 }}><X size={22} color={c.haze} /></Tap></Row>
            <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingTop: 8, paddingBottom: edge.bottom + 24 }}>{children}</KeyboardAwareScrollView>
          </Animated.View>
        </View>
      </KeyboardProvider>
    </Modal>
  )
}

export type Ask = { title: string; text: string; action: string; danger?: boolean; run: () => void }
export function Confirm({ ask, onClose }: { ask: Ask | null; onClose: () => void }) {
  const t = useT(), c = useTheme()
  return <Sheet open={!!ask} onClose={onClose} title={ask?.title ?? ''}>{ask && <View style={{ gap: 12 }}><T color={c.haze} style={{ marginBottom: 8 }}>{ask.text}</T><Button kind={ask.danger === false ? 'main' : 'danger'} title={ask.action} onPress={() => { onClose(); ask.run() }} /><Button kind="line" title={t('Go back', 'वापस जाएँ')} onPress={onClose} /></View>}</Sheet>
}

type Toast = { id: number; text: string; bad: boolean }
const useToasts = create<{ toast: Toast | null }>()(() => ({ toast: null }))
let count = 0
export function toast(text: string, bad = false) {
  const id = ++count
  useToasts.setState({ toast: { id, text, bad } })
  tap(bad ? 'bad' : 'good')
  setTimeout(() => { if (useToasts.getState().toast?.id === id) useToasts.setState({ toast: null }) }, bad ? 5000 : 3000)
}
export const failed = (e: unknown) => toast(message(e), true)

export function Toaster() {
  const { toast: now } = useToasts(), c = useTheme(), edge = useSafeAreaInsets()
  if (!now) return null
  return (
    <Animated.View key={now.id} entering={FadeInDown.duration(220)} exiting={FadeOut} pointerEvents="none" accessibilityLiveRegion="assertive" style={{ position: 'absolute', left: GUTTER, right: GUTTER, bottom: edge.bottom + 84, alignItems: 'center' }}>
      <View style={{ maxWidth: 520, backgroundColor: c.isDark ? '#f5f3ef' : '#14183a', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 13, borderLeftWidth: 4, borderLeftColor: now.bad ? '#d2364c' : '#2f9e6b' }}><T bold color={c.isDark ? '#14183a' : '#f5f3ef'}>{now.text}</T></View>
    </Animated.View>
  )
}
