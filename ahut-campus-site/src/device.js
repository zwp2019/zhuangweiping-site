const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : ''
const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const smallScreen = typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 900
const forceMobile =
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('mobile') === '1'

export const isMobile =
  forceMobile ||
  /Android|iPhone|iPad|iPod|Mobile|MicroMessenger|WeChat|MQQBrowser|UCBrowser/i.test(ua) ||
  (coarse && smallScreen)
