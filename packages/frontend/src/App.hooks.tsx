import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useMessageListener } from './state/socket/hooks'
import { useMyInfoActions } from './state/user/hooks'
import { useAuth, useLoginFlag } from './state/auth/hooks'
import { getRoomName } from './lib/util'
import { useUiActions } from './state/ui/hooks'
import { logger } from './lib/logger'
import { comsumeSocket } from './lib/auth'
import { events, type MessageEvent } from './lib/events'

const useRouter = () => {
  const login = useLoginFlag()
  const { fetchMyInfo } = useMyInfoActions()

  useEffect(() => {
    if (login === true) {
      fetchMyInfo()
    }
  }, [fetchMyInfo, login])

  useEffect(() => {
    try {
      const room = getRoomName(location.pathname)

      if (room) {
        document.title = `MZM (${room})`
      } else {
        document.title = `MZM`
      }
    } catch (e) {
      logger.error(e)
    }
  }, [])
}

const useResize = () => {
  const { onResize } = useUiActions()

  useEffect(() => {
    onResize(window.innerWidth)

    const handleResize = () => {
      onResize(window.innerWidth)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [onResize])
}

export const useApp = () => {
  useRouter()
  useResize()

  const { init: initAuth } = useAuth()
  const location = useLocation()
  const { handlers } = useMessageListener({ pathname: location.pathname })
  const initialized = useRef(false)

  useEffect(() => {
    logger.info('mzm:app:init')
    function authoriaedListener() {
      logger.info('mzm:listner:authorized', events.authorized)
      comsumeSocket()
    }
    function messageListener(event: Event) {
      const e = event as MessageEvent
      logger.info('mzm:listner:message', events.message, e.detail)

      if (handlers[e.detail.cmd]) {
        const handler = handlers[e.detail.cmd]
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        handler({ message: e.detail } as any)
      }
    }
    const eventTarget: EventTarget = window
    eventTarget.addEventListener(events.authorized, authoriaedListener)
    eventTarget.addEventListener(events.message, messageListener)
    if (!initialized.current) {
      initialized.current = true
      if (
        location.pathname !== '/login/success' &&
        !new URLSearchParams(location.search).has('auth_error')
      ) {
        initAuth()
      }
    }

    return () => {
      eventTarget.removeEventListener(events.authorized, authoriaedListener)
      eventTarget.removeEventListener(events.message, messageListener)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
