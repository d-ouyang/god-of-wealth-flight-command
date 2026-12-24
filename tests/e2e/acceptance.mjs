import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const defaultUrl = 'http://127.0.0.1:5173/'
const baseUrl = process.env.E2E_BASE_URL ?? defaultUrl

function findChromium() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) {
    const custom = resolve(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)
    if (existsSync(custom)) return custom
  }
  const cache = join(homedir(), 'Library/Caches/ms-playwright')
  if (existsSync(cache)) {
    for (const dir of readdirSync(cache).sort().reverse()) {
      if (dir.startsWith('chromium_headless_shell-')) {
        const candidate = join(cache, dir, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')
        if (existsSync(candidate)) return candidate
      }
      if (dir.startsWith('chromium-')) {
        const candidate = join(
          cache,
          dir,
          'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        )
        if (existsSync(candidate)) return candidate
      }
    }
  }
  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  if (existsSync(chrome)) return chrome
  throw new Error('No Chromium executable found. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE.')
}

async function reachable(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1500) })
    return response.ok
  } catch {
    return false
  }
}

async function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await reachable(url)) return
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Preview server did not become ready at ${url}`)
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function scenario(browser, { name, viewport, reducedMotion = 'no-preference' }) {
  const context = await browser.newContext({ viewport, reducedMotion })
  await context.addInitScript(() => localStorage.clear())
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const steps = []
  try {
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.waitForTimeout(350)

    assert((await page.title()) === '财神除夕指挥中心', '默认标题不是财神除夕指挥中心')
    const body = await page.locator('body').innerText()
    assert(body.includes('财神'), '缺少指挥中心名称')
    assert(body.includes('欧阳') && body.includes('上海'), '默认任务不是欧阳 / 上海')
    assert(body.includes('中国投放') && body.includes('全球搜刮'), '缺少中国投放 / 全球搜刮读数')
    assert(await page.locator('.command-bar').isVisible(), '顶栏不可见')
    assert(await page.getByRole('button', { name: '中文', exact: true }).isVisible(), '缺少中文按钮')
    assert(await page.getByRole('button', { name: 'EN', exact: true }).isVisible(), '缺少 EN 按钮')
    assert((await page.locator('.camera-rigs button').count()) === 4, '机位按钮不是 4 个')
    for (const speed of ['1x', '2x', '3x']) {
      assert(await page.getByRole('button', { name: speed, exact: true }).isVisible(), `缺少速度 ${speed}`)
    }
    const width = await page.evaluate(() => document.body.scrollWidth)
    assert(width <= viewport.width + 1, `页面横向溢出：${width} > ${viewport.width}`)
    if (viewport.width > 800) {
      const sidebarBottom = await page
        .locator('.panel.manifest')
        .evaluate((el) => Math.round(el.getBoundingClientRect().bottom))
      assert(
        sidebarBottom <= viewport.height,
        `遥测栏底部被裁切：${sidebarBottom} > ${viewport.height}`,
      )
    }
    steps.push('default')

    await page.getByRole('button', { name: '飞行清单', exact: true }).click()
    await page.waitForTimeout(250)
    assert(
      (await page.locator('.np-log li').count()) === 40,
      '默认飞行清单不是 40 个航点',
    )
    await page.getByLabel('关闭飞行清单').click()
    await page.waitForTimeout(150)
    steps.push('manifest')

    await page.getByRole('button', { name: '3x', exact: true }).click()
    const chase = page.locator('.camera-rigs button').nth(1)
    const arriveBy = Date.now() + 12000
    while (Date.now() < arriveBy && (await chase.getAttribute('aria-pressed')) !== 'true') {
      await page.waitForTimeout(200)
    }
    assert((await chase.getAttribute('aria-pressed')) === 'true', '进入中国区域后未自动切到财神追焦')
    await page.locator('.camera-rigs button').nth(0).click()
    await page.waitForTimeout(300)
    assert(
      (await page.locator('.camera-rigs button').nth(0).getAttribute('aria-pressed')) === 'true',
      '手动点回全球轨道失败',
    )
    await page.getByRole('button', { name: '1x', exact: true }).click()
    steps.push('auto-focus')

    for (let i = 0; i < 4; i++) {
      const button = page.locator('.camera-rigs button').nth(i)
      await button.click()
      await page.waitForTimeout(120)
      assert((await button.getAttribute('aria-pressed')) === 'true', `机位 ${i} 未选中`)
    }
    steps.push('cameras')

    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await page.waitForTimeout(150)
    assert(
      (await page.title()) === "God of Wealth New Year's Eve Command",
      '英文标题未切换',
    )
    assert(
      (await page.getByRole('button', { name: 'Zenith View', exact: true }).count()) === 1,
      '英文机位名未切换',
    )
    await page.getByRole('button', { name: '中文', exact: true }).click()
    steps.push('locale')

    const sound = page.locator('.sound-btn')
    assert((await sound.getAttribute('aria-pressed')) === 'false', '音效默认未静音')
    await sound.click()
    assert((await sound.getAttribute('aria-pressed')) === 'true', '音效开启失败')
    await sound.click()
    assert((await sound.getAttribute('aria-pressed')) === 'false', '音效关闭失败')
    steps.push('audio')

    await page.getByRole('button', { name: '定制城市', exact: true }).click()
    await page.getByRole('heading', { name: '定制我的城市' }).waitFor()
    await page.getByRole('button', { name: '锁定优先航点', exact: true }).click()
    await page.waitForTimeout(350)
    assert((await page.evaluate(() => location.hash)).startsWith('#gift='), '未生成 #gift= 链接')
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(350)
    const restored = await page.locator('body').innerText()
    assert(restored.includes('上海') && restored.includes('欧阳'), '#gift= 未还原任务')
    steps.push('share')

    await page.getByRole('button', { name: '导出', exact: true }).click()
    await page.getByRole('heading', { name: '证书与影片' }).waitFor()
    assert((await page.getByLabel('除夕官方证书').count()) === 1, '证书预览缺失')
    await page.getByRole('button', { name: '财神巡航', exact: true }).click()
    await page.waitForTimeout(250)
    assert((await page.getByLabel('财神巡航影片实时预览').count()) === 1, '影片预览缺失')
    await page.getByRole('button', { name: '关闭导出对话框', exact: true }).click()
    steps.push('export')

    if (reducedMotion === 'reduce') {
      assert(
        await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches),
        '减少动效媒体查询未生效',
      )
      steps.push('reduced-motion')
    }

    assert(errors.length === 0, `页面错误：${errors.join('; ')}`)
    return { name, viewport, reducedMotion, status: 'pass', steps, errors }
  } catch (error) {
    return { name, viewport, reducedMotion, status: 'fail', steps, errors, message: error.message }
  } finally {
    await context.close()
  }
}

let server = null
if (!(await reachable(baseUrl))) {
  server = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173', '--strictPort'], {
    cwd: root,
    stdio: 'ignore',
  })
}

try {
  await waitForServer(baseUrl)
  const browser = await chromium.launch({
    executablePath: findChromium(),
    headless: true,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-webgl'],
  })
  try {
    const scenarios = [
      { name: 'desktop-1440', viewport: { width: 1440, height: 900 } },
      { name: 'wide-1920', viewport: { width: 1920, height: 1080 } },
      { name: 'mobile-390', viewport: { width: 390, height: 844 } },
      { name: 'reduced-desktop', viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
      { name: 'reduced-mobile', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' },
    ]
    const results = []
    for (const item of scenarios) results.push(await scenario(browser, item))
    console.log(JSON.stringify(results, null, 2))
    if (results.some((r) => r.status === 'fail')) process.exitCode = 1
  } finally {
    await browser.close()
  }
} finally {
  if (server) server.kill('SIGTERM')
}
