/** How far before or behind, in words. `gap`: s, + when she is before the ghost. */
export const lead = (gap) => (Math.abs(gap) < 0.05 ? 'Level' : `${Math.abs(gap).toFixed(1)} s ${gap > 0 ? 'ahead' : 'behind'}`);
