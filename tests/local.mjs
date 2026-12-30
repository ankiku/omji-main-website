import { spawn } from 'node:child_process'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:net'

export async function local() {
  const path = await mkdtemp(join(tmpdir(), 'omji-test-'))
  const port = await new Promise((resolve) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })
  const url = 'http://127.0.0.1:' + port
  const user = 'example',
    pass = randomUUID()
  await writeFile(
    join(path, 'certificates.json'),
    JSON.stringify([{ certId: 'QA-0001', name: 'Test record' }]),
  )
  const child = spawn(process.execPath, ['dist/server/entry.mjs'], {
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      DATA_DIR: path,
      UPLOADS_DIR: join(path, 'uploads'),
      OMJI_SHOW_PUBLIC_PORTFOLIO: 'true',
      ADMIN_USER: user,
      ADMIN_PASSWORD: pass,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  process.on('exit', () => child.kill())
  await new Promise((resolve, reject) => {
    child.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('listening')) resolve()
    })
    child.once('exit', (code) => reject(Error('server closed ' + code)))
  })
  return { url, user, pass, path, close: () => child.kill() }
}
