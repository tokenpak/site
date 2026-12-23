// Both the demo and calculator use the same offline CLI run. See README.md.
export const version = '1.37.0';
export const model = 'claude-fable-5-2';
export const budget = 0.20;
export const curves = {
  warm: [.0456, .09728, .14916, .20124, .25352, .306, .35868, .41156],
  expired: [.908, .95968, 1.01156, 1.06364, 1.11592, 1.1684, 1.22108, 1.27396],
  fresh: [.133, .16918, .20556, .24214, .27892, .3159, .35308, .39046],
};
