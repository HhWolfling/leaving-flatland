/** Exact finite interval construction, apart from IEEE-754 rounding. */
export function cantorLevels(depth = 4, ratio = 1 / 3) {
  if (!Number.isInteger(depth) || depth < 0 || depth > 8) throw new RangeError('Stage must be an integer from 0 to 8.');
  if (!Number.isFinite(ratio) || ratio <= 0 || ratio > 0.5) throw new RangeError('Child ratio must be in (0, 0.5].');
  const levels = [[{left: 0, right: 1, address: ''}]];
  for (let n = 1; n <= depth; n++) {
    levels.push(levels[n - 1].flatMap(({left, right, address}) => {
      const length = (right - left) * ratio;
      return [{left, right: left + length, address: address + 'L'}, {left: right - length, right, address: address + 'R'}];
    }));
  }
  return levels;
}

export function cantorMetrics(depth, ratio) {
  cantorLevels(depth, ratio);
  return {count: 2 ** depth, retainedLength: (2 * ratio) ** depth, limitDimension: Math.log(2) / Math.log(1 / ratio)};
}
