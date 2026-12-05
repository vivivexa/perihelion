// Planet rendering: poster-flat worlds with banded atmospheres, terminator
// shadow, rings on the giants, dashed gravity rings that read as slingshot
// lanes, site markers, the station, and the Beacon's light.
import { COLORS, VIEW } from './config.js';
import { SITE_LABEL } from './world.js';

export function drawPlanet(ctx, world, p, cam) {
  ctx.strokeStyle = p.beacon && world.beaconLit() ? COLORS.gold : 'rgba(244,232,200,0.45)';
  ctx.lineWidth = p.beacon && world.beaconLit() ? 4 : 2;
  ctx.setLineDash([10, 9]);
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.gravityRing, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const g = ctx.createRadialGradient(p.x - p.r * 0.4, p.y - p.r * 0.4, p.r * 0.1, p.x, p.y, p.r);
  g.addColorStop(0, p.c1);
  g.addColorStop(1, p.c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = p.band;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(p.x - p.r, p.y - p.r * 0.25, p.r * 2, p.r * 0.26);
  ctx.fillRect(p.x - p.r, p.y + p.r * 0.3, p.r * 2, p.r * 0.16);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#05081a';
  ctx.fillRect(p.x + p.r * 0.35, p.y - p.r, p.r * 0.75, p.r * 2);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (p.ring) {
    ctx.strokeStyle = '#f4e8c8';
    ctx.lineWidth = Math.max(3, p.r * 0.05);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * 1.45, p.r * 0.5, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.beacon) drawBeaconLight(ctx, world, p);
  ctx.fillStyle = '#fff';
  ctx.font = '900 19px system-ui';
  ctx.textAlign = 'center';
  const nameScreenY = p.y - p.r - 16 - cam.y + VIEW.height / 2;
  const nameY = nameScreenY < 118 ? p.y + p.r + 30 : p.y - p.r - 16;
  const nameScreenX = p.x - cam.x + VIEW.width / 2;
  const clampedX = Math.max(90, Math.min(VIEW.width - 90, nameScreenX));
  ctx.fillText(p.name, p.x + (clampedX - nameScreenX), nameY);
  ctx.textAlign = 'left';
}

function drawBeaconLight(ctx, world, p) {
  const lit = world.beaconLit();
  ctx.fillStyle = lit ? COLORS.gold : 'rgba(255,247,224,0.35)';
  ctx.beginPath();
  ctx.arc(p.x, p.y, lit ? 16 + Math.sin(world.state.time * 4) * 3 : 9, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const g = ctx.createLinearGradient(p.x, p.y, p.x - 260, p.y - 180);
    g.addColorStop(0, 'rgba(255,210,63,0.7)');
    g.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - 300, p.y - 230);
    ctx.lineTo(p.x - 230, p.y - 260);
    ctx.fill();
  }
}

export function drawStation(ctx, world) {
  const st = world.state.station;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = COLORS.bone;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(st.x, st.y, st.r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(st.x, st.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 16px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(st.name, st.x, st.y - st.r - 12);
  ctx.textAlign = 'left';
}

export function drawSites(ctx, world) {
  const state = world.state;
  for (const site of world.allSites()) {
    const planet = world.planetById(site.planetId);
    if (!planet.revealed) continue;
    if (site.found) {
      ctx.fillStyle = 'rgba(53,208,186,0.9)';
      diamond(ctx, site.x, site.y, 7);
      continue;
    }
    if (!site.scanned) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '900 20px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('?', site.x, site.y + 7);
      ctx.textAlign = 'left';
      continue;
    }
    const pulse = 1 + Math.sin(state.time * 5 + site.x) * 0.12;
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(site.x, site.y, 20 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    diamond(ctx, site.x, site.y, 9);
    ctx.font = '900 16px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(SITE_LABEL[site.kind], site.x, site.y - 30);
    ctx.textAlign = 'left';
  }
}

function diamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.fill();
}
