const { markSaveChartControls, saveChartImage } = require('../lib/save-chart-image');

describe('saveChartImage', () => {
  let container;
  let downloadButton;
  let html2canvasMock;
  let resolveCapture;

  beforeEach(() => {
    document.body.innerHTML = '';
    container = document.createElement('section');
    const controls = document.createElement('div');
    markSaveChartControls(controls);
    downloadButton = document.createElement('button');
    downloadButton.type = 'button';
    downloadButton.textContent = '💾 Save as Image';
    controls.appendChild(downloadButton);
    container.appendChild(controls);
    document.body.appendChild(container);

    html2canvasMock = jest.fn(
      () =>
        new Promise((resolve) => {
          resolveCapture = resolve;
        })
    );
    global.html2canvas = html2canvasMock;
    HTMLCanvasElement.prototype.toDataURL = jest.fn(() => 'data:image/png;base64,abc');
    HTMLAnchorElement.prototype.click = jest.fn();
  });

  afterEach(() => {
    delete global.html2canvas;
  });

  async function waitForCaptureStart() {
    for (let attempt = 0; attempt < 20 && html2canvasMock.mock.calls.length === 0; attempt += 1) {
      await new Promise((resolve) => {
        setTimeout(resolve, 10);
      });
    }
  }

  function startSave() {
    return saveChartImage({
      container,
      button: downloadButton,
      filename: 'chart.png',
      backgroundColor: '#2b223d',
    });
  }

  test('shows busy progress on the visible save button while capture runs', async () => {
    const savePromise = startSave();

    expect(downloadButton.getAttribute('aria-busy')).toBe('true');
    expect(downloadButton.textContent).toMatch(/saving/i);
    expect(downloadButton.hidden).toBe(false);
    expect(getComputedStyle(downloadButton).visibility).not.toBe('hidden');
    expect(getComputedStyle(downloadButton.parentElement).visibility).not.toBe('hidden');
    expect(downloadButton.classList.contains('parkrun-save-chart-busy')).toBe(true);

    await waitForCaptureStart();
    expect(html2canvasMock).toHaveBeenCalled();

    resolveCapture(document.createElement('canvas'));
    await savePromise;

    expect(downloadButton.getAttribute('aria-busy')).toBe('false');
    expect(downloadButton.textContent).toBe('💾 Save as Image');
    expect(downloadButton.classList.contains('parkrun-save-chart-busy')).toBe(false);
  });

  test('starts capture even when animation frames are paused', async () => {
    const originalRaf = window.requestAnimationFrame;
    window.requestAnimationFrame = () => 0;

    try {
      const savePromise = startSave();
      expect(downloadButton.textContent).toMatch(/saving/i);
      await waitForCaptureStart();
      expect(html2canvasMock).toHaveBeenCalled();
      resolveCapture(document.createElement('canvas'));
      await savePromise;
    } finally {
      window.requestAnimationFrame = originalRaf;
    }
  });

  test('ignores nodes outside the container and omits the save controls from the clone', async () => {
    const outsider = document.createElement('table');
    document.body.appendChild(outsider);

    const savePromise = startSave();
    await waitForCaptureStart();

    const options = html2canvasMock.mock.calls[0][1];
    expect(options.ignoreElements(outsider)).toBe(true);
    expect(options.ignoreElements(container)).toBe(false);
    expect(options.ignoreElements(downloadButton)).toBe(false);
    expect(options.ignoreElements(document.body)).toBe(false);

    const clonedContainer = container.cloneNode(true);
    options.onclone(document, clonedContainer);
    expect(clonedContainer.querySelector('[data-save-chart-controls]').hidden).toBe(true);

    resolveCapture(document.createElement('canvas'));
    await savePromise;
  });
});
