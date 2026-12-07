// The sector map overlay: a top-down chart of the Reach with
// scanned sites named, the ship marked, and range rings.
import { SECTOR_RADIUS, SCAN_RANGE } from './config.js';

export function createSectorMap(canvas) {
  const ctx = canvas.getContext('2d');
  const map = {
    canvas,
    draw(sites, ship) {
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2;
      const scale = (Math.min(w, h) / 2 - 26) / SECTOR_RADIUS;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(6,10,24,0.94)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(120,180,255,0.35)';
      for (const ring of [0.33, 0.66, 1]) {
        ctx.beginPath(); ctx.arc(cx, cy, SECTOR_RADIUS * scale * ring, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(230,240,255,0.9)';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText('THE VAEL REACH — SECTOR CHART', 18, 26);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(160,190,230,0.8)';
      ctx.fillText('M closes the chart', 18, h - 16);
      for (const entry of sites) {
        const site = entry.config;
        const x = cx + site.x * scale, y = cy + site.z * scale;
        ctx.beginPath();
        ctx.arc(x, y, entry.scanned ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = entry.scanned ? `#${site.accent.toString(16).padStart(6, '0')}` : 'rgba(150,165,185,0.55)';
        ctx.fill();
        if (entry.scanned) {
          ctx.fillStyle = 'rgba(235,245,255,0.95)';
          ctx.font = '12px system-ui, sans-serif';
          ctx.fillText(site.name, x + 10, y + 4);
        }
      }
      const sx = cx + ship.group.position.x * scale, sy = cy + ship.group.position.z * scale;
      ctx.strokeStyle = 'rgba(102,217,255,0.5)';
      ctx.beginPath(); ctx.arc(sx, sy, SCAN_RANGE * scale, 0, Math.PI * 2); ctx.stroke();
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-ship.heading);
      ctx.fillStyle = '#66d9ff';
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(235,245,255,0.9)';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('Kestrel', sx + 10, sy + 4);
    },
  };
  return map;
}

