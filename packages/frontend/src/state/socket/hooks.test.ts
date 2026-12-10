import { afterEach, expect, test, vi } from 'vitest'
import { TO_CLIENT_CMD, TO_SERVER_CMD } from 'mzm-shared/src/type/socket'
import type { ToClientType } from 'mzm-shared/src/type/socket'
import { events, type MessageEvent } from '../../lib/events'
import { sendSocket } from '../../lib/client'
import { deliverSocket } from './hooks'

vi.mock('../../lib/client', () => ({
  sendSocket: vi.fn()
}))

const received: MessageEvent[] = []

function onMessage(event: Event) {
  received.push(event as MessageEvent)
}

afterEach(() => {
  window.removeEventListener(events.message, onMessage)
  received.length = 0
  vi.mocked(sendSocket).mockReset()
})

test('deliverSocket dispatches the rooms:get HTTP response', async () => {
  const payload: ToClientType = {
    cmd: TO_CLIENT_CMD.ROOMS_GET,
    user: 'user-id',
    rooms: [
      {
        id: 'entered-room-id',
        name: 'entered-room',
        description: '',
        iconUrl: null,
        unread: 0,
        replied: 0,
        status: 'open'
      }
    ],
    roomOrder: ['entered-room-id']
  }
  vi.mocked(sendSocket).mockResolvedValue({
    ok: true,
    status: 200,
    body: JSON.stringify(payload)
  })
  window.addEventListener(events.message, onMessage)

  deliverSocket({ cmd: TO_SERVER_CMD.ROOMS_GET })

  await vi.waitFor(() => expect(received).toHaveLength(1))
  expect(received[0]?.detail).toStrictEqual(payload)
})
