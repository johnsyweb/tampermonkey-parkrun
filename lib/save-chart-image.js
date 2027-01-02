const SAVE_BUTTON_BUSY_LABEL = 'Saving…';
const SAVE_BUTTON_BUSY_CLASS = 'parkrun-save-chart-busy';
const SAVE_PROGRESS_STYLE_ID = 'parkrun-save-chart-progress-style';
const SAVE_CONTROLS_DATASET_KEY = 'saveChartControls';

function markSaveChartControls(element) {
  element.dataset[SAVE_CONTROLS_DATASET_KEY] = 'true';
}

function ensureSaveProgressStyles() {
  if (document.getElementById(SAVE_PROGRESS_STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = SAVE_PROGRESS_STYLE_ID;
  style.textContent = `
    @keyframes parkrun-save-chart-progress {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .${SAVE_BUTTON_BUSY_CLASS} {
      position: relative;
      overflow: hidden;
    }
    .${SAVE_BUTTON_BUSY_CLASS}::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(43, 34, 61, 0.35),
        transparent
      );
      animation: parkrun-save-chart-progress 1s linear infinite;
    }
  `;
  document.head.appendChild(style);
}

function idleSaveButtonLabel(button) {
  if (!button.dataset.saveChartIdleLabel) {
    button.dataset.saveChartIdleLabel = button.textContent;
  }
  return button.dataset.saveChartIdleLabel;
}

function setSaveButtonBusy(button, busy) {
  ensureSaveProgressStyles();
  const idleLabel = idleSaveButtonLabel(button);
  button.setAttribute('aria-busy', busy ? 'true' : 'false');
  button.classList.toggle(SAVE_BUTTON_BUSY_CLASS, busy);
  button.textContent = busy ? SAVE_BUTTON_BUSY_LABEL : idleLabel;
  button.style.cursor = busy ? 'progress' : 'pointer';
}

function shouldIgnoreCaptureElement(element, container) {
  return !(container.contains(element) || element.contains(container));
}

function hideSaveControlsInClone(clonedContainer) {
  clonedContainer.querySelectorAll('[data-save-chart-controls]').forEach((controls) => {
    controls.hidden = true;
  });
}

function waitForNextPaint() {
  return new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) {
        return;
      }
      finished = true;
      resolve();
    };
    requestAnimationFrame(() => {
      requestAnimationFrame(finish);
    });
    setTimeout(finish, 32);
  });
}

function downloadChartImage(renderedCanvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = renderedCanvas.toDataURL('image/png');
  link.click();
}

async function saveChartImage({ container, button, filename, backgroundColor }) {
  if (button.getAttribute('aria-busy') === 'true') {
    return;
  }

  setSaveButtonBusy(button, true);
  try {
    await waitForNextPaint();
    const renderedCanvas = await html2canvas(container, {
      backgroundColor,
      scale: 2,
      logging: false,
      allowTaint: true,
      useCORS: true,
      ignoreElements: (element) => shouldIgnoreCaptureElement(element, container),
      onclone: (_clonedDocument, clonedContainer) => hideSaveControlsInClone(clonedContainer),
    });
    downloadChartImage(renderedCanvas, filename);
  } finally {
    setSaveButtonBusy(button, false);
  }
}

module.exports = {
  markSaveChartControls,
  saveChartImage,
};
