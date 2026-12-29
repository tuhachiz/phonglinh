// A narrow window, touch laptop, or desktop install must not unlock the game.
// Do not use screen size: it changes on rotation, zoom and foldable displays.
export function isPhone(nav = navigator) {
  if (!(nav.maxTouchPoints > 0)) return false;
  if (/^(Win|Mac|CrOS)/i.test(nav.platform || '')) return false;
  const ua = nav.userAgent || '';
  if (/iPad|iPod|Tablet|Macintosh|Windows|CrOS|PlayBook|Kindle|Silk\/|Android TV|SmartTV/i.test(ua)) return false;
  if (/iPhone/i.test(ua)) return true;
  if (!/Android/i.test(ua)) return false;
  return nav.userAgentData?.mobile ?? /\bMobile\b/i.test(ua);
}
