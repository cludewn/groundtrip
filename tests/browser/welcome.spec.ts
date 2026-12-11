import { expect, test } from '@playwright/test'

const projectStatus =
  /ハッカソンの成果物として公開.*AIによる旅行プランの提案.*地図サービスを使った営業時間・移動時間の確認.*一般公開していません.*正式リリースの予定はありません/
const hackathonName = /^DevFest GDGoC Japan Hackathon 2026/
const hackathonUrl = 'https://df-hack26.gdgs.jp/'

test.beforeEach(async ({ context }) => {
  await context.route(/^https:\/\//, (route) => route.abort())
})

test('初回のWelcomeは名古屋の写真を見せ、明示操作後だけホームへ進む', async ({ context, page }) => {
  let generationRequests = 0
  await page.route('**/api/trips/generate', (route) => {
    generationRequests += 1
    return route.abort()
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await context.route(hackathonUrl, (route) => route.fulfill({ body: 'Hackathon fixture' }))
  await page.goto('/welcome')

  await expect(page.getByRole('heading', { name: /次の旅は、\s*名古屋から。/ })).toBeVisible()
  await expect(page.getByRole('img', { name: 'GroundTrip' })).toBeVisible()
  await expect(page.getByText(projectStatus)).toBeVisible()
  const hackathonLink = page.getByRole('link', { name: hackathonName })
  await expect(hackathonLink).toBeVisible()
  await expect(hackathonLink).toHaveAttribute('href', hackathonUrl)
  await expect(page.getByRole('button', { name: '旅をはじめる' })).toBeVisible()
  const castle = page.locator('img[src*="castle"]')
  await expect(castle).toBeVisible()
  await expect
    .poll(() => castle.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)

  await page.getByRole('button', { name: '旅をはじめる' }).click()
  await page.waitForURL('/')
  await expect(page.getByRole('button', { name: '旅をはじめる' })).toHaveCount(0)
  const notice = page.getByRole('region', { name: '公開状況のお知らせ' })
  await expect(notice.getByText(projectStatus)).toBeVisible()
  await expect(page.getByRole('main').locator(':scope > :first-child')).toHaveAccessibleName(
    '公開状況のお知らせ',
  )
  const [hackathonPage] = await Promise.all([page.waitForEvent('popup'), hackathonLink.click()])
  await expect(hackathonPage).toHaveURL(hackathonUrl)
  await expect(page).toHaveURL('/')
  await hackathonPage.close()
  await page.getByRole('button', { name: 'しおり', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'しおり', exact: true })).toBeVisible()
  await expect(notice).toHaveCount(0)
  expect(generationRequests).toBe(0)
})

test('高さが足りないWelcomeでも案内リンク・開始ボタン・利用条件にキーボードで到達できる', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 400 })
  await page.goto('/welcome')

  const hackathonLink = page.getByRole('link', { name: hackathonName })
  await page.keyboard.press('Tab')
  // ブラウザによってはスクロール領域そのものにもフォーカスが止まる。
  if (await page.locator('[data-welcome-screen] .overflow-y-auto:focus').count()) {
    await page.keyboard.press('Tab')
  }
  await expect(hackathonLink).toBeFocused()
  await expect(hackathonLink).toBeInViewport({ ratio: 1 })

  const start = page.getByRole('button', { name: '旅をはじめる' })
  await page.keyboard.press('Tab')
  await expect(start).toBeFocused()
  await expect(start).toBeInViewport({ ratio: 1 })

  const terms = page.getByRole('link', { name: '利用条件・プライバシー' })
  await page.keyboard.press('Tab')
  await expect(terms).toBeFocused()
  await expect(terms).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Enter')
  await page.waitForURL('/terms')
})
