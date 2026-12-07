// Keyboard and mouse state for the survey ship's controls.
export function createInput() {
  const keys = new Set();
  const state = { keys, mouseX: 0, mouseY: 0, mouseDown: false };
  const down = (event) => {
    keys.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  };
  const up = (event) => keys.delete(event.code);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => { keys.clear(); state.mouseDown = false; });
  window.addEventListener('mousemove', (event) => { state.mouseX = event.clientX; state.mouseY = event.clientY; });
  window.addEventListener('mousedown', (event) => { if (event.button === 0) state.mouseDown = true; });
  window.addEventListener('mouseup', (event) => { if (event.button === 0) state.mouseDown = false; });
  state.isDown = (code) => keys.has(code);
  state.thrustHeld = () => keys.has('KeyW') || keys.has('ArrowUp') || state.mouseDown;
  state.boostHeld = () => keys.has('ShiftLeft') || keys.has('ShiftRight');
  state.scanHeld = () => keys.has('KeyE');
  state.turnAxis = () => (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + (keys.has('KeyD') || keys.has('ArrowRight') ? -1 : 0);
  return state;
}

