/** How fast a chair goes that has `left` metres to the top, while the two on it are still talking: slower and slower, and never quite there. */
export const pace = (left, speed = 5) => speed * Math.min(1, Math.max(0, (left - 6) / 60));
