import { test, expect } from '../../fixtures'
import { openElasticvue } from '../../helpers'

test.describe('theme', () => {
  test('changes to the dark theme and keeps it after a reload', async ({ page }) => {
    await openElasticvue(page)
    await page.getByTestId('change-theme-button').click()
    await page.getByTestId('change-theme__dark').click()

    await expect(page.locator('body')).toHaveClass(/theme--dark/)
    await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toContain('dark')
    await page.reload()
    await expect(page.locator('body')).toHaveClass(/theme--dark/)
  })
})

test.describe('release notice', () => {
  test('links to the release post and stays hidden after dismissing it', async ({ page }) => {
    await openElasticvue(page)
    const notice = page.getByTestId('release-notice')
    await expect(notice).toBeVisible()
    await expect(page.getByTestId('release-notice-blog')).toHaveAttribute('href', 'https://elasticvue.com/blog/elasticvue-2-0')

    await page.getByTestId('release-notice-dismiss').click()
    await expect(notice).toBeHidden()
    await page.reload()
    await expect(page.getByTestId('release-notice')).toBeHidden()
  })
})
