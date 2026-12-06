'use client'

import { useEffect } from 'react'
import { stageElementId } from '@/lib/language-courses/stage-hash'

/** Open the `<details>` inside the stage a fragment names. */
function openStageTarget(hash: string) {
  const id = stageElementId(hash)
  if (!id) return
  const details = document.getElementById(id)?.querySelector('details')
  if (details && !details.open) details.open = true
}

/**
 * Opens the stage a fragment link names.
 *
 * `stagePath` addresses a stage as `#stage-<id>` so no link emits a query; the
 * fragment scrolls to the section on its own, but the lessons sit inside a
 * `<details>` and the server cannot know which one the fragment names, so the
 * target would stay collapsed. This opens it.
 *
 * Two paths need it: a page loaded with the fragment (the effect below), and a
 * click on a stage link from the same page. The second cannot rely on
 * `hashchange`, because the client router handles an in-page fragment through
 * `history.pushState` and scrolls the target without firing the event, so the
 * click is read as well. A click to another route is left to the destination
 * page, which mounts this component and reads its own fragment. A stage with no
 * JavaScript is still reachable: its summary is a real disclosure.
 */
export function StageHash() {
  useEffect(() => {
    openStageTarget(window.location.hash)
    const onHashChange = () => openStageTarget(window.location.hash)
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(anchor instanceof HTMLAnchorElement)) return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname !== window.location.pathname) return
      openStageTarget(url.hash)
    }
    window.addEventListener('hashchange', onHashChange)
    // Capture, because the client router's own click handler calls
    // `preventDefault` before the bubbling listener would see the event.
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  return null
}
