const { readFile } = require('node:fs/promises')
const { join } = require('node:path')

async function readNpmVersion(name, timeout = 20_000) {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`, {
    signal: AbortSignal.timeout(timeout),
  })
  if (!response.ok) throw new Error(`${name}: registry returned ${response.status}`)
  const packument = await response.json()
  const version = packument['dist-tags']?.latest
  const release = packument.versions?.[version]
  const published = Date.parse(packument.time?.[version])
  if (release?.name !== name || !release.dsh?.bundle || release.deprecated || !Number.isFinite(published)) {
    throw new Error(`${name}: latest is not an active DSH bundle with a publish time`)
  }

  return {
    version,
    publishTimestamp: Math.floor(published / 1000),
    source: { type: 'npm' },
    ...(release.engines?.dsh && { engines: { dsh: release.engines.dsh } }),
  }
}

async function dshIndex(request, response) {
  response.setHeader('Access-Control-Allow-Origin', '*')
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET, HEAD')
    response.end()
    return
  }
  const snapshot = JSON.parse(await readFile(join(__dirname, '../dsh/index.json'), 'utf8'))
  let usedSnapshot = false
  const plugins = await Promise.all(snapshot.plugins.map(async plugin => {
    try {
      const latest = await readNpmVersion(plugin.name, 4_000)
      return { ...plugin, versions: [latest] }
    } catch (error) {
      console.warn(error.message)
      usedSnapshot = true
      return plugin
    }
  }))

  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  response.setHeader('Vercel-CDN-Cache-Control', usedSnapshot ? 'public, s-maxage=30' : 'public, s-maxage=300')
  response.end(request.method === 'HEAD' ? undefined : JSON.stringify({ ...snapshot, plugins }))
}

module.exports = dshIndex
module.exports.readNpmVersion = readNpmVersion
