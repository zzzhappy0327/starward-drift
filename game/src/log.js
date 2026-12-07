// The discovery log: timestamped entries for finds and events,
// newest first, kept in the side panel.
export function formatMissionClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `T+${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function createLog(listElement) {
  const entries = [];
  const log = {
    entries,
    add(elapsed, title, body) {
      const item = { time: formatMissionClock(elapsed), title, body };
      entries.unshift(item);
      const li = document.createElement('li');
      const head = document.createElement('strong');
      head.textContent = `${item.time} — ${title}`;
      const text = document.createElement('span');
      text.textContent = body;
      li.append(head, text);
      listElement.prepend(li);
      while (listElement.children.length > 9) listElement.lastChild.remove();
      return item;
    },
    clear() {
      entries.length = 0;
      listElement.replaceChildren();
    },
  };
  return log;
}

