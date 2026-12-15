import { cleanup, signal } from 'nsh'
import process from 'process'
import { connect as dial, type WebSocketConnection } from 'websocket'

export type Reply = { port?: number, consolePort?: number, logs?: string[], versions?: string[], candidate?: string, current?: string, running?: boolean, error?: string }
export function connect(id: string) {
  const data = signal<Reply>({})
  const busy = signal(true)
  let client: WebSocketConnection | undefined
  let closed = false
  function fail() { data.set({error:'宿主连接中断，请重新打开插件'}); busy.set(false) }
  function send(action: string, args: Record<string, string> = {}) {
    busy.set(true)
    if (!client) return fail()
    client.write('software ' + JSON.stringify({ ...args, action }) + '\n').catch(fail)
  }
  function receive(line: string) {
    try {
      const msg = JSON.parse(line)
      if (msg.type === 'ready' && msg.software === id) return send('status')
      if (msg.type !== 'software') return fail()
      data.set(msg.error ? { ...data(), error: msg.error } : msg)
      busy.set(false)
    } catch { fail() }
  }
  async function start() {
    const [port, secret] = process.env.EP_NATIVE_PIPE!.split(':')
    client = await dial('ws://127.0.0.1:' + port + '/')
    if (closed) return client.close()
    await client.write(secret)
    await client.write('ack\n')
    for (;;) {
      const line = await client.read()
      if (typeof line !== 'string') return fail()
      receive(line)
    }
  }
  start().catch(e => { console.error(String(e)); fail() })
  cleanup(() => { closed = true; client?.close() })
  return { data, busy, send }
}
