import { test, expect, Page } from '../../fixtures'
import { APP, ES_ROOT } from '../../helpers'
import { openSearch, queryInput, rows } from '../../helpers/search'
import { mockElastic8 } from '../../mocks/elastic_8'
import { mockSearchCluster } from '../../mocks/search'

test.describe.configure({ mode: 'parallel' })

type ClusterRequest = { cluster: string; method: string; path: string; body: string | null }

const CLUSTERS = ['first', 'second']

const setup = async (page: Page, { searchable = false } = {}) => {
  const requests: ClusterRequest[] = []
  await mockElastic8(page)
  if (searchable) await mockSearchCluster(page, { version: 8 })
  await page.route(`${ES_ROOT}**`, async (route) => {
    const request = route.request()
    if (request.method() !== 'OPTIONS') {
      const credentials = (await request.headerValue('authorization'))?.replace('Basic ', '') ?? ''
      requests.push({
        cluster: Buffer.from(credentials, 'base64').toString().split(':')[0],
        method: request.method(),
        path: new URL(request.url()).pathname,
        body: request.postData()
      })
    }
    if (request.method() === 'DELETE') return route.fulfill({ json: { acknowledged: true } })
    return route.fallback()
  })
  await page.addInitScript((ids) => {
    window.localStorage.setItem(
      'connection',
      JSON.stringify({
        activeClusterId: ids[0],
        clusters: ids.map((id) => ({
          id,
          name: `${id} cluster`,
          uri: 'http://localhost:9200/',
          status: 'green',
          clusterName: '',
          version: '8.15.0',
          majorVersion: '8',
          distribution: 'elasticsearch',
          flavor: 'default',
          auth: { authType: 'basicAuth', authData: { username: id, password: 'secret' } }
        }))
      })
    )
  }, CLUSTERS)
  await page.goto(APP)
  return requests
}

const switchTo = async (page: Page, cluster: string) => {
  await page.getByTestId('cluster-selection').click()
  await page.getByTestId(`cluster-table-row-${CLUSTERS.indexOf(cluster)}`).click()
}

const expectCluster = async (page: Page, cluster: string, path: string) => {
  await expect(page).toHaveURL(new RegExp(`/cluster/${cluster}/${path}(\\?|$)`))
  await expect(page.getByTestId('cluster-selection')).toContainText(`${cluster} cluster`)
}

const deletes = (requests: ClusterRequest[]) =>
  requests.filter((r) => r.method === 'DELETE').map((r) => `${r.cluster} ${r.path}`)

test.describe('Cluster switch', () => {
  test('searches the selected cluster after switching on the search page', async ({ page }) => {
    const requests = await setup(page, { searchable: true })
    const searchedClusters = (query: string) =>
      requests.filter((r) => r.path.endsWith('/_search') && r.body?.includes(query)).map((r) => r.cluster)
    const submit = async (query: string) => {
      await queryInput(page).fill(query)
      await page.getByTestId('search-submit').click()
      await expect.poll(() => searchedClusters(query)).not.toEqual([])
    }

    await openSearch(page)
    await submit('title:alien')

    await switchTo(page, 'second')
    await expectCluster(page, 'second', 'search')
    await expect(rows(page).first()).toBeVisible()
    await expect(queryInput(page)).toHaveValue('*')
    await submit('title:heat')
    await expectCluster(page, 'second', 'search')

    await switchTo(page, 'first')
    await expectCluster(page, 'first', 'search')
    await expect(queryInput(page)).toHaveValue('title:alien')
    await submit('title:gladiator')
    await expectCluster(page, 'first', 'search')

    expect(searchedClusters('alien')).not.toContain('second')
    expect(searchedClusters('heat')).toEqual(['second'])
    expect(searchedClusters('gladiator')).toEqual(['first'])
  })

  test('sends rest requests to the selected cluster', async ({ page }) => {
    const requests = await setup(page)
    const sendDelete = async (path: string) => {
      await page.getByTestId('rest-method').first().click()
      await page.getByRole('option', { name: 'DELETE', exact: true }).click()
      await page.getByTestId('rest-path').fill(path)
      await page.locator('#send_request').click()
      await expect.poll(() => deletes(requests).at(-1)).toContain(`/${path}`)
    }

    await page.locator('#rest').click()
    await sendDelete('one')

    await switchTo(page, 'second')
    await expectCluster(page, 'second', 'rest')
    await sendDelete('two')

    await page.goBack()
    await expectCluster(page, 'first', 'rest')
    await expect(page.getByTestId('rest-path')).toHaveValue('one')
    await sendDelete('three')

    expect(deletes(requests)).toEqual(['first /one', 'second /two', 'first /three'])
  })

  test('deletes indices on the selected cluster', async ({ page }) => {
    const requests = await setup(page)
    page.on('dialog', (dialog) => dialog.accept())

    await page.locator('#indices').click()
    await expect(page.getByTestId('indices-table')).toContainText('movies')
    await switchTo(page, 'second')
    await expectCluster(page, 'second', 'indices')

    await page.getByTestId('indices-table').locator('tr', { hasText: 'movies' }).getByTestId('index-row-menu').click()
    await page.getByText('Delete index', { exact: true }).click()

    await expect.poll(() => deletes(requests)).toEqual(['second /movies'])
    await expectCluster(page, 'second', 'indices')
  })
})
