jest.mock('react-native-reanimated', () => {
  const { createElement } = require('react'), RN = require('react-native'), plain = (v) => v, shared = (value) => ({ value }), chain = new Proxy(function () {}, { get: () => () => chain })
  return { __esModule: true, default: { View: RN.View, Text: RN.Text, createAnimatedComponent: (C) => function Plain(p) { return createElement(C, p) } }, useSharedValue: shared, useAnimatedStyle: (f) => f(), useAnimatedProps: (f) => f(), useReducedMotion: () => true, withTiming: plain, withRepeat: plain, withDelay: (_, v) => v, FadeIn: chain, FadeInDown: chain, FadeOut: chain, SlideInDown: chain, ZoomIn: chain }
})
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-secure-store', () => { const m = new Map(); return { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1, getItemAsync: jest.fn(async (k) => m.get(k) ?? null), setItemAsync: jest.fn(async (k, v) => { m.set(k, v) }), deleteItemAsync: jest.fn(async (k) => { m.delete(k) }) } })
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false } }))
jest.mock('react-native-keyboard-controller', () => require('react-native-keyboard-controller/jest'))
