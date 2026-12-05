// Ship rendering: a bone-white survey ship with vermilion fins, an orange
// thrust flame, a braking arc, a long gold ion wake so drift reads at
// thumbnail size, and the slingshot velocity callout when gravity pays out.
import { COLORS } from './config.js';

export function drawShip(ctx, world) {
  const s = world.state.ship;
  for (let i = 1; i < s.wake.length; i += 1) {
    const a = s.wake[i - 1];
    const b = s.wake[i];
    ctx.strokeStyle = `rgba(255,210,63,${Math.max(0, b.a) * 0.75})`;
    ctx.lineWidth = 3 + b.a * 10;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  ctx.scale(1.4, 1.4);
  if (s.thrusting) {
    const flicker = 1 + Math.sin(world.state.time * 40) * 0.18;
    ctx.fillStyle = COLORS.flame;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-16 - 30 * flicker, -8);
    ctx.lineTo(-24, 0);
    ctx.lineTo(-16 - 30 * flicker, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-34 * flicker, -4);
    ctx.lineTo(-34 * flicker, 4);
    ctx.fill();
  }
  if (s.braking) {
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 24, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.bone;
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(-18, -13);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-18, 13);
  ctx.fill();
  ctx.fillStyle = COLORS.vermilion;
  ctx.beginPath();
  ctx.moveTo(-4, -9);
  ctx.lineTo(-18, -13);
  ctx.lineTo(-12, -2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, 9);
  ctx.lineTo(-18, 13);
  ctx.lineTo(-12, 2);
  ctx.fill();
  ctx.fillStyle = '#1b2a5e';
  ctx.beginPath();
  ctx.arc(7, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (s.sling > 0.25) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = '900 20px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`SLINGSHOT +${Math.round(s.sling * 38)}% VELOCITY`, s.x, s.y - 34);
    ctx.textAlign = 'left';
  }
}
