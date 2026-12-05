// Input: keyboard flight plus touch buttons drawn by the HUD. One frame of
// input is a plain object the ship step and the autopilot both produce.
export function emptyInput() {
  return { left: false, right: false, thrust: false, brake: false, scan: false, collect: false, pause: false, confirm: false, restart: false, buyTank: false, buyScan: false, buyEngine: false };
}

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const touch = { left: false, right: false, thrust: false, brake: false, scan: false, collect: false };
  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'thrust', KeyW: 'thrust',
    ArrowDown: 'brake', KeyS: 'brake',
  };
  window.addEventListener('keydown', (e) => {
    if (keyMap[e.code] || ['Space', 'KeyF', 'KeyP', 'KeyR', 'Enter', 'Digit1', 'Digit2', 'Digit3'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));

  const zones = [
    { key: 'left', x: 24, y: 600, w: 84, h: 84 },
    { key: 'right', x: 124, y: 600, w: 84, h: 84 },
    { key: 'thrust', x: 1040, y: 600, w: 100, h: 84 },
    { key: 'brake', x: 1156, y: 600, w: 100, h: 84 },
    { key: 'scan', x: 1040, y: 500, w: 100, h: 84 },
    { key: 'collect', x: 1156, y: 500, w: 100, h: 84 },
  ];
  function setTouch(e, down) {
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 1280;
    const py = ((e.clientY - rect.top) / rect.height) * 720;
    for (const z of zones) {
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) touch[z.key] = down;
    }
  }
  canvas.addEventListener('pointerdown', (e) => setTouch(e, true));
  canvas.addEventListener('pointerup', (e) => setTouch(e, false));
  canvas.addEventListener('pointercancel', () => { for (const k of Object.keys(touch)) touch[k] = false; });

  return {
    read() {
      const input = emptyInput();
      for (const code of held) if (keyMap[code]) input[keyMap[code]] = true;
      for (const k of Object.keys(touch)) if (touch[k]) input[k] = true;
      if (pressed.has('Space')) input.scan = true;
      if (pressed.has('KeyF')) input.collect = true;
      if (pressed.has('KeyP')) input.pause = true;
      if (pressed.has('KeyR')) input.restart = true;
      if (pressed.has('Enter')) input.confirm = true;
      if (pressed.has('Digit1')) input.buyTank = true;
      if (pressed.has('Digit2')) input.buyScan = true;
      if (pressed.has('Digit3')) input.buyEngine = true;
      pressed.clear();
      return input;
    },
  };
}
