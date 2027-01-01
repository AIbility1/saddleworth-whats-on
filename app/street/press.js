// When a thumb went down or came up: the press's own time, and not when a slow phone got round to it, so that letting go is as true at twenty pictures a second as at sixty.
export const pressed = () => { const now = performance.now(), e = window.event, t = e && e.timeStamp; return t > now - 1000 && t <= now ? t : now; };
