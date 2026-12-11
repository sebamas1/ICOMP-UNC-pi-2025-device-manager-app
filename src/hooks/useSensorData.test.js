import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useSensorData } from './useSensorData.js'

const history = vi.fn(async () => ([{ timestamp: 't', value: 1, source: 'sensor' }]))

vi.mock('../services/api.js', () => ({
  getSensorHistory: (...args) => history(...args)
}))

describe('useSensorData', () => {
  it('loads history on mount', async () => {
    const { result } = renderHook(() =>
      useSensorData({ deviceId: 1, sensorId: 2, sensorType: 'Temperature' })
    )
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.readings.length).toBe(1)
  })

  it('fetchCurrent resincroniza con el historial real del backend', async () => {
    const { result } = renderHook(() =>
      useSensorData({ deviceId: 1, sensorId: 2, sensorType: 'Temperature' })
    )
    await waitFor(() => expect(result.current.loading).toBe(false))
    const callsBefore = history.mock.calls.length

    await act(async () => {
      await result.current.fetchCurrent()
    })

    expect(history.mock.calls.length).toBe(callsBefore + 1)
    expect(result.current.readings[0].value).toBe(1)
  })
})

