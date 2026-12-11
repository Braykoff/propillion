// Site settings that change per deployment.
export const CONFIG = {
  // Where today's flight lives (relative to index.html).
  dataUrl: 'daily.json',
  // "think we missed an answer? tell us" — a form, mailto: or team-channel link.
  // Leave empty to hide the link.
  feedbackUrl: '',
  // How often the results screen re-checks daily.json for a new flight (ms).
  recheckMs: 5 * 60 * 1000,
};
