import { fireEvent, render, screen } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { KundliChart } from '@/astro/drawing'
import { BirthForm } from '@/ui/BirthForm'
import { Button, Status } from '@/ui/kit'

const wrap = ({ children }: { children: ReactNode }) => <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } }}><QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider></SafeAreaProvider>

it('a busy button cannot be pressed twice', async () => {
  const press = jest.fn()
  await render(<Button title="Pay" busy onPress={press} />, { wrapper: wrap })
  await fireEvent.press(screen.getByLabelText('Pay'))
  expect(press).not.toHaveBeenCalled()
})
it('the birth form explains what is missing and sends nothing', async () => {
  const send = jest.fn()
  await render(<BirthForm action="Go" onSubmit={send} />, { wrapper: wrap })
  await fireEvent.changeText(screen.getByLabelText('Day'), '31')
  await fireEvent.changeText(screen.getByLabelText('Month'), '02')
  await fireEvent.changeText(screen.getByLabelText('Year'), '1990')
  await fireEvent.press(screen.getByLabelText('Go'))
  expect(send).not.toHaveBeenCalled()
  expect(screen.getByText('Enter a real date between 1800 and today')).toBeTruthy()
  expect(screen.getByText('Choose a place from the list')).toBeTruthy()
})
it('the birth form sends exact values', async () => {
  const send = jest.fn(), place = { name: 'Buxar', country: 'India', latitude: 25.5755, longitude: 83.9804, timezone: 'Asia/Kolkata' }
  await render(<BirthForm initial={{ label: 'Asha', date: '1992-05-04', time: '18:30', place }} action="Go" onSubmit={send} />, { wrapper: wrap })
  await fireEvent.press(screen.getByLabelText('Go'))
  expect(send).toHaveBeenCalledWith({ label: 'Asha', date: '1992-05-04', time: '18:30', place })
})
it('a chart can be read aloud', async () => {
  await render(<KundliChart lagna={0} planets={[{ name: 'Moon', sign: 3, degree: 12.5, nakshatra: 7, pada: 3 }]} lang="en" size={300} title="Birth chart" />, { wrapper: wrap })
  expect(screen.getByLabelText('Birth chart. Moon, Cancer 12°30′, Pushya 3')).toBeTruthy()
})
it('statuses are words, not codes', async () => {
  await render(<Status value="NEEDS_RESCHEDULE" />, { wrapper: wrap })
  expect(screen.getByText('Needs a new time')).toBeTruthy()
})
