/**
 * Mobile Camera Capture, Canvas Preprocessing, Sample Book Page Generator, and Multi-Script OCR
 */

export class CameraOcrManager {
  constructor() {
    this.stream = null;
    this.sourceCanvas = document.createElement('canvas');
    this.processedCanvas = null;
    this.rotationDeg = 0;
    this.hasImage = false;
    this.tesseractLoaded = false;
  }

  /**
   * Request rear camera on mobile or default camera on desktop.
   */
  async startCamera(videoEl) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error(
        'Camera API unavailable. On mobile phones, browsers require HTTPS (or localhost) to access the camera. You can also use "Upload / Take Photo" below.'
      );
    }

    this.stopCamera();

    const constraints = {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    };

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoEl.srcObject = this.stream;
      await videoEl.play();
      return {
        active: true,
        label: this.stream.getVideoTracks()[0]?.label || 'Camera Ready',
      };
    } catch (err) {
      throw new Error(`Could not open camera (${err.message}). Try "Upload / Take Photo" or check camera permissions.`);
    }
  }

  stopCamera(videoEl = null) {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
  }

  /**
   * Capture current frame from live video element into sourceCanvas.
   */
  captureFromVideo(videoEl) {
    if (!videoEl || !videoEl.videoWidth) {
      throw new Error('Camera feed is not active yet.');
    }
    this.rotationDeg = 0;
    this.sourceCanvas.width = videoEl.videoWidth;
    this.sourceCanvas.height = videoEl.videoHeight;
    const ctx = this.sourceCanvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0);
    this.hasImage = true;
  }

  /**
   * Load an image File / Blob into sourceCanvas.
   */
  loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        this.rotationDeg = 0;
        const maxDim = 2000;
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (Math.max(w, h) > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        this.sourceCanvas.width = w;
        this.sourceCanvas.height = h;
        const ctx = this.sourceCanvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        this.hasImage = true;
        resolve({ width: w, height: h });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not decode selected image.'));
      };
      img.src = url;
    });
  }

  /**
   * Generate a realistic printed Carnatic music book page on sourceCanvas for instant testing.
   */
  loadSampleBookPage(variant = 'varnam') {
    this.rotationDeg = 0;
    const w = 1100;
    const h = 760;
    this.sourceCanvas.width = w;
    this.sourceCanvas.height = h;
    const ctx = this.sourceCanvas.getContext('2d');

    // Warm paper texture
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#d8cbb3';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    ctx.fillStyle = '#1e1b18';
    ctx.textBaseline = 'top';

    const lines =
      variant === 'kirtanam'
        ? [
            { text: 'VATAPI GANAPATIM BHAJE (Hamsadhwani - Adi)', font: 'bold 26px Georgia, serif', y: 48 },
            { text: 'Pallavi', font: 'bold 22px Georgia, serif', y: 110 },
            { text: 'p , g r | s , .n .p | s , r g | r , s ,', font: '22px monospace', y: 152 },
            { text: 'Va - ta - | pi - ga na | pa - tim - | bha - je -', font: '20px Georgia, serif', y: 186 },
            { text: 'Anupallavi', font: 'bold 22px Georgia, serif', y: 248 },
            { text: 'p , p , | p , g p | n , n , | S , n p', font: '22px monospace', y: 290 },
            { text: 'Bhu - ta - | di - sam - | se - vi - | ta - cha ra', font: '20px Georgia, serif', y: 324 },
            { text: 'Charanam', font: 'bold 22px Georgia, serif', y: 386 },
            { text: 'p , g p | n , p g | r , g p | g r s ,', font: '22px monospace', y: 428 },
            { text: 'Pu - ra - | kum - bha - | sam - bha va | mu ni va ra', font: '20px Georgia, serif', y: 462 },
          ]
        : [
            { text: 'NINNU KORI (Mohanam - Adi Tala Varnam)', font: 'bold 26px Georgia, serif', y: 48 },
            { text: 'Pallavi', font: 'bold 22px Georgia, serif', y: 105 },
            { text: 'g g r , | s s r r | g g r s | r g p g', font: '22px monospace', y: 145 },
            { text: 'Nin - nu - | ko - ri - | yun - na - | nu - ra -', font: '20px Georgia, serif', y: 179 },
            { text: 'Anupallavi', font: 'bold 22px Georgia, serif', y: 240 },
            { text: 'p , p , | g p d p | S , S , | d S R G', font: '22px monospace', y: 280 },
            { text: 'Nan - nu - | pa - lim - | pa - sa - | ma - ya -', font: '20px Georgia, serif', y: 314 },
            { text: 'Muktayi Swaram', font: 'bold 22px Georgia, serif', y: 375 },
            { text: 'g r g p | g r s r | g p d S | d p g r', font: '22px monospace', y: 415 },
            { text: 'Charanam', font: 'bold 22px Georgia, serif', y: 475 },
            { text: 'p , d p | g , p g | r s r g | p , d ,', font: '22px monospace', y: 515 },
            { text: 'San - nu - | tam - ga - | sri - ni - | va - sa -', font: '20px Georgia, serif', y: 549 },
            { text: 'Ettugada Swaram 1', font: 'bold 22px Georgia, serif', y: 610 },
            { text: 'p , , , | g , , , | r , , , | s , , ,', font: '22px monospace', y: 650 },
          ];

    for (const item of lines) {
      ctx.font = item.font;
      ctx.fillText(item.text, 56, item.y);
    }

    this.hasImage = true;
  }

  rotate90() {
    this.rotationDeg = (this.rotationDeg + 90) % 360;
  }

  /**
   * Apply rotation, contrast enhancement, and optional binarization threshold onto targetCanvas.
   */
  renderProcessed(targetCanvas, { enhanceContrast = true, threshold = 0 } = {}) {
    if (!this.hasImage) return;
    this.processedCanvas = targetCanvas;

    const sw = this.sourceCanvas.width;
    const sh = this.sourceCanvas.height;
    const swap = this.rotationDeg === 90 || this.rotationDeg === 270;
    targetCanvas.width = swap ? sh : sw;
    targetCanvas.height = swap ? sw : sh;

    const ctx = targetCanvas.getContext('2d');
    ctx.save();
    ctx.translate(targetCanvas.width / 2, targetCanvas.height / 2);
    ctx.rotate((this.rotationDeg * Math.PI) / 180);
    ctx.drawImage(this.sourceCanvas, -sw / 2, -sh / 2);
    ctx.restore();

    if (!enhanceContrast && threshold <= 0) return;

    const imgData = ctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
    const data = imgData.data;

    // Convert to grayscale and optionally stretch contrast / binarize
    let minL = 255;
    let maxL = 0;
    const lum = new Uint8Array(data.length / 4);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const y = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      lum[p] = y;
      if (y < minL) minL = y;
      if (y > maxL) maxL = y;
    }

    const span = Math.max(1, maxL - minL);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      let val = lum[p];
      if (enhanceContrast) {
        val = Math.round(((val - minL) / span) * 255);
      }
      if (threshold > 0) {
        val = val >= threshold ? 255 : 0;
      }
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    }

    ctx.putImageData(imgData, 0, 0);
  }

  /**
   * Ensure Tesseract.js is loaded dynamically from CDN.
   */
  async ensureTesseract() {
    if (window.Tesseract) return window.Tesseract;
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      script.onload = resolve;
      script.onerror = () =>
        reject(new Error('Could not load Tesseract.js OCR library (check internet connection). You can still type or paste notation directly in the Editor!'));
      document.head.appendChild(script);
    });
    this.tesseractLoaded = true;
    return window.Tesseract;
  }

  /**
   * Run multi-script OCR on the processed canvas.
   */
  async runOcr(targetCanvas, ocrLang = 'eng', onProgress = null) {
    if (!this.hasImage) {
      throw new Error('Please capture a photo, upload an image, or load a sample book page first.');
    }
    const Tesseract = await this.ensureTesseract();
    onProgress?.({ status: `Initializing OCR (${ocrLang})...`, progress: 0.05 });

    const result = await Tesseract.recognize(targetCanvas, ocrLang, {
      logger: (m) => {
        if (m && typeof m.progress === 'number') {
          onProgress?.({
            status: m.status || 'Recognizing Carnatic text...',
            progress: m.progress,
          });
        }
      },
    });

    return result?.data?.text || '';
  }
}
