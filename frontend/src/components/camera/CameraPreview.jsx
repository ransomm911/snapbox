import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import Icon from '../Icon';

const CameraPreview = forwardRef(function CameraPreview(
  {
    isStreaming,
    cameraError,
    onStartCamera,
    onStopCamera,
    isMirrored = true,
    flashActive = false,
    hud = null,
    children, // Overlays such as Countdown
  },
  ref
) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [internalError, setInternalError] = useState('');

  // Start the webcam feed
  const startStream = async () => {
    setLoading(true);
    setInternalError('');

    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser Anda tidak mendukung akses kamera (MediaDevices API).');
      }

      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      setLoading(false);
      if (onStartCamera) onStartCamera(stream);
    } catch (err) {
      setLoading(false);
      let userMsg = 'Gagal mengakses kamera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        userMsg = 'Izin kamera ditolak. Izinkan akses kamera melalui bilah alamat browser Anda.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        userMsg = 'Perangkat webcam tidak ditemukan. Pastikan webcam terpasang.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        userMsg = 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut dan coba lagi.';
      } else if (err.message) {
        userMsg = err.message;
      }
      setInternalError(userMsg);
      if (onStopCamera) onStopCamera();
    }
  };

  // Stop the webcam feed
  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (onStopCamera) onStopCamera();
  };

  // Expose captureFrame, startStream, and stopStream via ref
  useImperativeHandle(ref, () => ({
    captureFrame: () => {
      const video = videoRef.current;
      if (!video || !streamRef.current) return null;

      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      // Mirror capture if preview is mirrored so output matches what user sees
      if (isMirrored) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(video, 0, 0, width, height);
      return canvas.toDataURL('image/jpeg', 0.95);
    },
    startStream,
    stopStream,
  }));

  // Auto-start on mount
  useEffect(() => {
    startStream();

    // Critical cleanup: Stop all tracks when component unmounts
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeError = cameraError || internalError;

  return (
    <div className="sb-cam-viewfinder-wrap">
      {/* Viewfinder Frame */}
      <div className="sb-cam-viewfinder">
        {/* Subtle Corner Guides */}
        <div className="sb-cam-corner" style={{ top: 12, left: 12, borderTop: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ top: 12, right: 12, borderTop: '2px solid var(--accent)', borderRight: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ bottom: 12, left: 12, borderBottom: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)' }} />
        <div className="sb-cam-corner" style={{ bottom: 12, right: 12, borderBottom: '2px solid var(--accent)', borderRight: '2px solid var(--accent)' }} />

        {/* Analog Viewfinder HUD */}
        {hud}

        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className="sb-cam-video"
          style={{
            transform: isMirrored ? 'scaleX(-1)' : 'none',
            display: isStreaming && !activeError ? 'block' : 'none',
          }}
        />

        {/* Loading State */}
        {loading && (
          <div className="sb-cam-center-overlay">
            <div className="sb-spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <div className="sb-cam-overlay-title" style={{ marginTop: 16 }}>
              Menghubungkan ke webcam…
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && activeError && (
          <div className="sb-cam-center-overlay">
            <Icon name="alert" size={40} style={{ color: 'var(--danger)' }} />
            <div className="sb-cam-overlay-title">Kamera tidak dapat diakses</div>
            <p className="sb-cam-overlay-desc">{activeError}</p>
            <button
              type="button"
              className="sb-btn-primary"
              style={{ height: 38, padding: '0 20px', fontSize: 13 }}
              onClick={startStream}
            >
              <Icon name="refresh" size={16} />
              <span>Coba akses kembali</span>
            </button>
          </div>
        )}

        {/* Camera Off State */}
        {!loading && !activeError && !isStreaming && (
          <div className="sb-cam-center-overlay">
            <Icon name="camera" size={40} style={{ color: 'var(--muted)' }} />
            <div className="sb-cam-overlay-title">Kamera dinonaktifkan</div>
            <p className="sb-cam-overlay-desc">
              Kamera saat ini sedang mati. Klik tombol di bawah untuk menyalakan kembali.
            </p>
            <button
              type="button"
              className="sb-btn-primary"
              style={{ height: 38, padding: '0 20px', fontSize: 13 }}
              onClick={startStream}
            >
              <Icon name="camera" size={16} />
              <span>Nyalakan kamera</span>
            </button>
          </div>
        )}

        {/* Flash Animation Layer */}
        {flashActive && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#FFFFFF',
              zIndex: 30,
              pointerEvents: 'none',
              animation: 'cameraFlash 0.45s ease-out forwards',
            }}
          />
        )}

        {/* Overlays (e.g. Countdown) */}
        {children}
      </div>
    </div>
  );
});

export default CameraPreview;
