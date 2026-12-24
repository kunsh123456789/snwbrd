/** Whether this is a phone or a tablet: a finger, and nothing to point with. */
export const isTouch = typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;
