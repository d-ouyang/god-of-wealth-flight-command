import { createElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { localizeCity, routeCities, selectableCities, type City } from '../data/worldCities'
import { defaultPriorityFor } from '../store/flightStore'
import { LocaleProvider } from '../i18n/LocaleContext'
import { CityInfo } from '../components/CityInfo'
import { FlightManifest } from '../components/FlightManifest'
import { flightRoute } from './flightArcs'
import {
  getRouteMode,
  getRouteModeState,
  resetRouteMode,
  setNextStop,
  setRouteLegProvider,
  setRouteMode,
  subscribeRouteMode,
} from './routeMode'

const priority = defaultPriorityFor('zh')
const city = (code: string): City => {
  const found = selectableCities.find((c) => c.code === code)
  if (!found) throw new Error(`Missing city ${code}`)
  return found
}

beforeEach(() => {
  resetRouteMode()
  setRouteLegProvider(() => ({ from: city('NYC'), next: city('LON') }))
})

afterEach(() => {
  setRouteLegProvider(null)
  resetRouteMode()
})

describe('routeMode store', () => {
  it('默认使用 global 模式，东亚优先城市按大圆顺序覆盖', () => {
    expect(getRouteMode()).toBe('global')
    expect(routeCities.length).toBeGreaterThanOrEqual(26)
    expect(routeCities.length).toBeLessThanOrEqual(28)
    const route = flightRoute(priority)
    expect(route).toHaveLength(27)
    expect(route.find((c) => c.code === 'SHA')?.name).toBe('上海')
    const codes = ['BKK', 'SIN', 'SYD', 'TPE', 'HKG', 'SHA', 'PEK', 'SEL', 'TYO']
    const indices = codes.map((code) => route.findIndex((c) => c.code === code))
    expect(indices.every((index) => index >= 0)).toBe(true)
    expect(indices).toEqual([...indices].sort((a, b) => a - b))
  })

  it('扩展后可选城市列表仍按城市代码唯一', () => {
    const codes = selectableCities.map((c) => c.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('按最短绕路插入东亚优先城市', () => {
    const route = flightRoute({ ...priority, city: city('MNL') })
    expect(route).toHaveLength(28)
    const at = route.findIndex((c) => c.code === 'MNL')
    const neighbors = [route[at - 1].code, route[at + 1].code]
    expect(neighbors.every((code) => ['SYD', 'TPE', 'HKG'].includes(code))).toBe(true)
    expect(neighbors.some((code) => ['TPE', 'HKG'].includes(code))).toBe(true)
  })

  it('支持 east-asia 与 express 模式切换并序列化通知', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeRouteMode(listener)
    setRouteMode('east-asia')
    expect(getRouteMode()).toBe('east-asia')
    const eastAsia = flightRoute(priority)
    expect(eastAsia).toHaveLength(12)
    expect(eastAsia.map((c) => c.code)).toEqual(
      expect.arrayContaining(['SHA', 'PEK', 'HKG', 'TPE', 'SEL', 'TYO', 'SIN', 'BKK', 'SYD']),
    )
    setRouteMode('express')
    expect(getRouteModeState().mode).toBe('express')
    const express = flightRoute(priority)
    expect(express).toHaveLength(12)
    expect(express.map((c) => c.code)).toEqual(
      expect.arrayContaining(['NYC', 'LON', 'PAR', 'CAI', 'DXB', 'BOM', 'SIN', 'SHA', 'TYO', 'SYD', 'LAX', 'SAO']),
    )
    setRouteMode('global')
    expect(flightRoute(priority)).toHaveLength(27)
    expect(listener).toHaveBeenCalledTimes(3)
    setRouteMode('global')
    expect(listener).toHaveBeenCalledTimes(3)
    unsubscribe()
  })

  it('把城市插到当前航段终点之后且不重复', () => {
    const manila = city('MNL')
    setNextStop(manila)
    expect(getRouteModeState().override?.city.code).toBe('MNL')
    const route = flightRoute(priority)
    expect(route[2].code).toBe('MNL')
    expect(route.filter((c) => c.code === 'MNL')).toHaveLength(1)
    expect(route).toHaveLength(28)

    // 已在线路中的城市改为下一站时移动而非重复
    setNextStop(city('SAO'))
    const moved = flightRoute(priority)
    expect(moved[2].code).toBe('SAO')
    expect(moved.filter((c) => c.code === 'SAO')).toHaveLength(1)
    expect(moved).toHaveLength(27)
  })

  it('再次点击同一城市或切换模式清除覆盖', () => {
    const ams = city('AMS')
    setNextStop(ams)
    setNextStop(localizeCity(ams, 'zh'))
    expect(getRouteModeState().override).toBeNull()
    expect(flightRoute(priority)).toHaveLength(27)

    setNextStop(ams)
    expect(flightRoute(priority)).toHaveLength(28)
    setRouteMode('east-asia')
    expect(getRouteModeState().override).toBeNull()
    expect(flightRoute(priority)).toHaveLength(12)
    expect(flightRoute(priority).some((c) => c.code === 'AMS')).toBe(false)
  })

  it('无引擎锚点时退化为最短绕路插入', () => {
    setRouteLegProvider(null)
    const manila = city('MNL')
    setNextStop(manila)
    const route = flightRoute(priority)
    expect(route).toHaveLength(28)
    expect(route.filter((c) => c.code === 'MNL')).toHaveLength(1)
  })
})

describe('route command UI', () => {
  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = () => undefined
  })
  afterEach(() => cleanup())

  it('清单模式选择器切换模式并同步站点总数', () => {
    const route = flightRoute(priority)
    render(
      createElement(LocaleProvider, {
        locale: 'zh',
        setLocale: () => undefined,
        children: createElement(FlightManifest, {
          priority,
          route,
          nextIndex: 0,
          onClose: () => undefined,
          onSelect: () => undefined,
        }),
      }),
    )
    expect(screen.getByText('27 个航点')).toBeInTheDocument()
    const select = screen.getByLabelText('航线模式')
    expect(select).toHaveValue('global')
    fireEvent.change(select, { target: { value: 'express' } })
    expect(screen.getByText('12 个航点')).toBeInTheDocument()
    expect(getRouteMode()).toBe('express')
  })

  it('城市信息按钮设置与清除下一站', () => {
    const manila = city('MNL')
    render(
      createElement(LocaleProvider, {
        locale: 'zh',
        setLocale: () => undefined,
        children: createElement(CityInfo, {
          city: manila,
          priority,
          close: () => undefined,
          edit: () => undefined,
        }),
      }),
    )
    const button = screen.getByRole('button', { name: '设为下一站' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(getRouteModeState().override?.city.code).toBe('MNL')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(getRouteModeState().override).toBeNull()
  })
})
