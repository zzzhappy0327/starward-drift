// HUD updates: fuel gauge, data cores, sites scanned, the
// contextual prompt and the scan progress indicator.
export function grabHud() {
  const byId = (id) => document.getElementById(id);
  return {
    fuelFill: byId('fuel-fill'), fuelText: byId('fuel-text'),
    coresText: byId('cores-text'), sitesText: byId('sites-text'),
    prompt: byId('prompt'), scanWrap: byId('scan-wrap'), scanFill: byId('scan-fill'),
    scanLabel: byId('scan-label'), upgradeText: byId('upgrade-text'),
  };
}

export function updateHud(hud, state) {
  const pct = Math.max(0, Math.min(100, state.fuel));
  hud.fuelFill.style.width = `${pct}%`;
  hud.fuelFill.classList.toggle('low', pct <= 25);
  hud.fuelText.textContent = `${Math.ceil(pct)} / 100`;
  hud.coresText.textContent = String(state.cores);
  hud.sitesText.textContent = `${state.scannedCount} / 7`;
  hud.upgradeText.textContent = state.upgraded ? 'Engine tuning: fitted' : '';
}

export function showPrompt(hud, text) {
  hud.prompt.textContent = text || '';
  hud.prompt.classList.toggle('visible', !!text);
}

export function showScanProgress(hud, fraction, siteName) {
  if (fraction === null || fraction === undefined) {
    hud.scanWrap.classList.remove('visible');
    return;
  }
  hud.scanWrap.classList.add('visible');
  hud.scanFill.style.width = `${Math.round(fraction * 100)}%`;
  hud.scanLabel.textContent = `Scanning ${siteName} — ${Math.round(fraction * 100)}%`;
}

