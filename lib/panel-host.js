const HOST_ID = 'parkrun-panel-host';
const HOUSE_BACKGROUND = '#2b223d';
const HOUSE_ACCENT = '#FFA300';
const HOUSE_TEXT = '#e0e0e0';

function findInsertionPoint() {
  const heading = document.querySelector('h2');
  if (!heading) {
    return null;
  }

  let sibling = heading.nextElementSibling;
  while (sibling) {
    if (sibling.tagName === 'H3') {
      return sibling;
    }
    sibling = sibling.nextElementSibling;
  }

  return heading;
}

function findResultsInsertionPoint() {
  return (
    document.querySelector('.Results-header .statistics-card-grid') ||
    document.querySelector('.Results-header h3') ||
    document.querySelector('h1')
  );
}

function findEventHistoryInsertionPoint() {
  return (
    document.querySelector('.Results-header h1') ||
    document.querySelector('h1') ||
    document.querySelector('h1, h2, h3')
  );
}

function isSingleEventResultsPath(pathname) {
  return /\/results\/(?:\d{4}-\d{2}-\d{2}|\d+)\/?$/.test(pathname);
}

function isEventHistoryPath(pathname) {
  return /\/results\/eventhistory\/?$/.test(pathname);
}

function attachPanel(element, { id, label, insertionPoint, storageKey }) {
  if (!element || !insertionPoint || !insertionPoint.parentNode) {
    return;
  }

  element.id = id;
  element.dataset.parkrunPanel = id;
  element.dataset.parkrunPanelLabel = label;
  element.dataset.parkrunPanelStorage = storageKey;

  if (!element.parentNode) {
    insertionPoint.parentNode.insertBefore(element, insertionPoint.nextSibling);
  }

  refreshPanelHost(insertionPoint, storageKey);
}

function refreshPanelHost(insertionPoint, storageKey) {
  const panels = markedPanels(storageKey);
  if (!panels.length) {
    return;
  }

  const host = ensureHost(insertionPoint, storageKey);
  panels.forEach((panel) => host.appendChild(panel));
  host.style.maxWidth = widestMaxWidth(panels);
  renderHost(host, panels, storageKey);
}

function markedPanels(storageKey) {
  return [...document.querySelectorAll('[data-parkrun-panel]')]
    .filter((panel) => panel.dataset.parkrunPanelStorage === storageKey)
    .sort((left, right) =>
      left.dataset.parkrunPanelLabel.localeCompare(right.dataset.parkrunPanelLabel, undefined, {
        sensitivity: 'base',
      })
    );
}

function ensureHost(insertionPoint, storageKey) {
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    return existing;
  }

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.dataset.parkrunPanelStorage = storageKey;
  host.style.width = '100%';
  host.style.marginLeft = 'auto';
  host.style.marginRight = 'auto';
  insertionPoint.parentNode.insertBefore(host, insertionPoint.nextSibling);
  return host;
}

function widestMaxWidth(panels) {
  const widths = panels
    .map((panel) => panel.style.maxWidth)
    .filter((value) => value.endsWith('px'))
    .map((value) => Number.parseInt(value, 10));
  return widths.length ? `${Math.max(...widths)}px` : 'none';
}

function renderHost(host, panels, storageKey) {
  const selectedId = selectedPanelId(panels, storageKey);
  syncTabList(host, panels, selectedId, storageKey);

  panels.forEach((panel) => {
    const selected = panel.id === selectedId;
    setPanelVisible(panel, selected);
    if (panels.length > 1) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `${panel.id}-tab`);
    } else {
      panel.removeAttribute('role');
      panel.removeAttribute('aria-labelledby');
    }
    if (selected) {
      showPanel(panel);
    }
  });
}

function syncTabList(host, panels, selectedId, storageKey) {
  const existing = host.querySelector('[role="tablist"]');
  const currentIds = existing
    ? [...existing.querySelectorAll('[role="tab"]')].map((tab) => tab.getAttribute('aria-controls'))
    : [];
  const nextIds = panels.map((panel) => panel.id);
  const sameTabs =
    panels.length > 1 &&
    currentIds.length === nextIds.length &&
    currentIds.every((id, index) => id === nextIds[index]);

  if (panels.length < 2) {
    existing?.remove();
    return;
  }

  if (!sameTabs) {
    existing?.remove();
    host.insertBefore(createTabList(panels, selectedId, storageKey), host.firstChild);
    return;
  }

  [...existing.querySelectorAll('[role="tab"]')].forEach((tab) => {
    const selected = tab.getAttribute('aria-controls') === selectedId;
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
    styleTab(tab, selected);
  });
}

function selectedPanelId(panels, storageKey) {
  const storedId = localStorage.getItem(storageKey);
  return panels.some((panel) => panel.id === storedId) ? storedId : panels[0].id;
}

function createTabList(panels, selectedId, storageKey) {
  const tabList = document.createElement('div');
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Installed parkrun panels');
  tabList.style.display = 'flex';
  tabList.style.flexWrap = 'wrap';
  tabList.style.gap = '8px';
  tabList.style.justifyContent = 'center';
  tabList.style.margin = '12px auto';

  panels.forEach((panel) => {
    tabList.appendChild(createTab(panel, panel.id === selectedId, panels, storageKey));
  });

  tabList.addEventListener('keydown', (event) => {
    onTabKey(event, tabList, panels, storageKey);
  });
  return tabList;
}

function createTab(panel, selected, panels, storageKey) {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.id = `${panel.id}-tab`;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  tab.setAttribute('aria-selected', selected ? 'true' : 'false');
  tab.tabIndex = selected ? 0 : -1;
  tab.textContent = panel.dataset.parkrunPanelLabel;
  styleTab(tab, selected);
  tab.addEventListener('click', () => {
    selectPanel(panels, panel.id, storageKey);
    document.getElementById(tab.id)?.focus();
  });
  tab.addEventListener('focus', () => {
    tab.style.outline = `2px solid ${HOUSE_ACCENT}`;
    tab.style.outlineOffset = '2px';
  });
  tab.addEventListener('blur', () => {
    tab.style.outline = 'none';
  });
  return tab;
}

function styleTab(tab, selected) {
  tab.style.backgroundColor = selected ? HOUSE_ACCENT : HOUSE_BACKGROUND;
  tab.style.color = selected ? HOUSE_BACKGROUND : HOUSE_TEXT;
  tab.style.border = `1px solid ${HOUSE_ACCENT}`;
  tab.style.borderRadius = '4px';
  tab.style.padding = '6px 12px';
  tab.style.cursor = 'pointer';
  tab.style.fontWeight = 'bold';
}

function onTabKey(event, tabList, panels, storageKey) {
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const currentIndex = tabs.indexOf(event.target);
  if (currentIndex < 0) {
    return;
  }

  const nextIndex = nextTabIndex(event.key, currentIndex, tabs.length);
  if (nextIndex === null) {
    return;
  }

  event.preventDefault();
  selectPanel(panels, panels[nextIndex].id, storageKey);
  document.getElementById(`${panels[nextIndex].id}-tab`)?.focus();
}

function nextTabIndex(key, currentIndex, count) {
  if (key === 'ArrowRight') {
    return (currentIndex + 1) % count;
  }
  if (key === 'ArrowLeft') {
    return (currentIndex - 1 + count) % count;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return count - 1;
  }
  return null;
}

function selectPanel(panels, panelId, storageKey) {
  localStorage.setItem(storageKey, panelId);
  const host = document.getElementById(HOST_ID);
  if (host) {
    renderHost(host, panels, storageKey);
  }
}

function setPanelVisible(panel, visible) {
  if (visible) {
    panel.hidden = false;
    panel.removeAttribute('aria-hidden');
    panel.style.display = panel.dataset.parkrunPanelDisplay || '';
    return;
  }

  if (!Object.prototype.hasOwnProperty.call(panel.dataset, 'parkrunPanelDisplay')) {
    panel.dataset.parkrunPanelDisplay = panel.style.display;
  }
  panel.hidden = true;
  panel.setAttribute('aria-hidden', 'true');
  panel.style.display = 'none';
}

function showPanel(panel) {
  panel.querySelectorAll('canvas').forEach((canvas) => {
    const chart = window.Chart?.getChart?.(canvas);
    chart?.resize();
    chart?.update('none');
  });
  panel.dispatchEvent(new Event('parkrun-panel-shown'));
}

module.exports = {
  attachPanel,
  findEventHistoryInsertionPoint,
  findInsertionPoint,
  findResultsInsertionPoint,
  isEventHistoryPath,
  isSingleEventResultsPath,
};
