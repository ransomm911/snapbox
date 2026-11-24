import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import CameraPreview from '../components/camera/CameraPreview';
import CountdownOverlay from '../components/camera/CountdownOverlay';
import PhotoReview from '../components/camera/PhotoReview';
import PhotoEditor from '../components/editor/PhotoEditor';
import PhotoStripComposer from '../components/strip/PhotoStripComposer';
import FinalStripPreview from '../components/strip/FinalStripPreview';
import Icon from '../components/Icon';

const DEFAULT_TOTAL_PHOTOS = 4;
const COUNTDOWN_SECONDS = 3;

export default function PhotoboothPage({ navigate }) {
  const { isAuthenticated } = useAuth();
  const isGuest = !isAuthenticated;
  const cameraRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const poseTimeoutRef = useRef(null);
  const flashTimeoutRef = useRef(null);

  // Camera & Stream States
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [cameraError, setCameraError] = useState('');
  const [flashActive, setFlashActive] = useState(false);

  // Session Flow States: 'ready' | 'running' | 'review' | 'editor' | 'composer' | 'preview'
  const [sessionState, setSessionState] = useState('ready');
  const [photos, setPhotos] = useState([]);
  const [editedPhotos, setEditedPhotos] = useState([]);
  const [stripDataUrl, setStripDataUrl] = useState('');
  const [composerMetadata, setComposerMetadata] = useState({
    template: 'classic_vertical',
    bgColor: '#FFFFFF',
    caption: 'SnapBox Studio',
  });
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [isIntermission, setIsIntermission] = useState(false);

  const clearAllTimers = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (poseTimeoutRef.current) {
      clearTimeout(poseTimeoutRef.current);
      poseTimeoutRef.current = null;
    }
    if (flashTimeoutRef.current) {
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = null;
    }
  }, []);

  // Clean up any running countdown timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Handler when CameraPreview confirms camera has started
  const handleStartCamera = () => {
    setIsStreaming(true);
    setCameraError('');
  };

  // Handler when CameraPreview stops
  const handleStopCamera = () => {
    setIsStreaming(false);
  };

  // Trigger camera flash effect
  const triggerFlash = () => {
    setFlashActive(true);
    if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = setTimeout(() => {
      setFlashActive(false);
      flashTimeoutRef.current = null;
    }, 450);
  };

  // Countdown and Auto-Capture Sequence
  const runPhotoSequence = useCallback(
    (photoIdx, currentPhotos) => {
      if (photoIdx >= DEFAULT_TOTAL_PHOTOS) {
        clearAllTimers();
        setSessionState('review');
        return;
      }

      setCurrentPhotoIndex(photoIdx);
      setIsIntermission(false);

      let currentSec = COUNTDOWN_SECONDS;
      setCountdown(currentSec);

      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }

      countdownIntervalRef.current = setInterval(() => {
        currentSec -= 1;
        setCountdown(currentSec);

        if (currentSec <= 0) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;

          // 1. Trigger Flash
          triggerFlash();

          // 2. Capture Frame from Canvas with null/undefined guard
          const capturedDataUrl = cameraRef.current?.captureFrame();
          if (!capturedDataUrl) {
            clearAllTimers();
            setIsIntermission(false);
            setSessionState('ready');
            setCameraError('Gagal menangkap gambar dari kamera. Pastikan kamera aktif dan coba lagi.');
            return;
          }

          const updatedPhotos = [...currentPhotos, capturedDataUrl];
          setPhotos(updatedPhotos);

          // 3. Check if more photos remain
          const nextIdx = photoIdx + 1;
          if (nextIdx < DEFAULT_TOTAL_PHOTOS) {
            // Show intermission between poses (~1.8 seconds)
            setIsIntermission(true);
            poseTimeoutRef.current = setTimeout(() => {
              poseTimeoutRef.current = null;
              runPhotoSequence(nextIdx, updatedPhotos);
            }, 1800);
          } else {
            // Finished!
            poseTimeoutRef.current = setTimeout(() => {
              poseTimeoutRef.current = null;
              clearAllTimers();
              setSessionState('review');
            }, 600);
          }
        }
      }, 1000);
    },
    [clearAllTimers]
  );

  // Start a new 4-photo capture session
  const handleStartSession = () => {
    if (!isStreaming) {
      alert('Kamera belum aktif. Silakan nyalakan kamera terlebih dahulu.');
      return;
    }
    clearAllTimers();
    setCameraError('');
    setPhotos([]);
    setEditedPhotos([]);
    setStripDataUrl('');
    setSessionState('running');
    runPhotoSequence(0, []);
  };

  // Retake the entire session
  const handleRetake = () => {
    clearAllTimers();
    setPhotos([]);
    setEditedPhotos([]);
    setStripDataUrl('');
    setSessionState('ready');
    setCurrentPhotoIndex(0);
    setCountdown(COUNTDOWN_SECONDS);
    setIsIntermission(false);
  };

  // Review → Continue to DIP Editor
  const handleReviewContinue = (reviewedPhotos) => {
    setEditedPhotos([...reviewedPhotos]);
    setSessionState('editor');
  };

  // Editor → Back to Review
  const handleEditorBack = () => {
    setSessionState('review');
  };

  // Editor → Continue to Strip Composer
  const handleEditorContinueToStrip = (newEditedPhotos) => {
    setEditedPhotos(newEditedPhotos);
    setSessionState('composer');
  };

  // Composer → Back to Editor
  const handleComposerBack = () => {
    setSessionState('editor');
  };

  // Composer → Continue to Final Preview
  const handleComposerContinueToPreview = (finalStrip, meta = {}) => {
    setStripDataUrl(finalStrip);
    if (meta.template) setComposerMetadata(meta);
    setSessionState('preview');
  };

  const getStatusLabel = () => {
    switch (sessionState) {
      case 'ready':
      case 'running':
        return 'Langkah 1 dari 4';
      case 'review':
        return 'Langkah 1 dari 4';
      case 'editor':
        return 'Langkah 2 dari 4';
      case 'composer':
        return 'Langkah 3 dari 4';
      case 'preview':
        return 'Langkah 4 dari 4';
      default:
        return '';
    }
  };

  return (
    <div className="sb-cam-page">
      <div className="sb-cam-container">
        {/* Top Breadcrumb & Status */}
        <div className="sb-cam-topbar">
          <button
            type="button"
            className="sb-cam-backlink"
            onClick={() => navigate(isGuest ? '/login' : '/dashboard')}
          >
            {isGuest ? 'Kembali ke halaman masuk' : 'Kembali ke dashboard'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isGuest && (
              <span className="sb-chip">
                <Icon name="user" size={13} />
                <span>Mode Tamu</span>
              </span>
            )}
            <div className="sb-cam-status-pill">
              <span>{getStatusLabel()}</span>
            </div>
          </div>
        </div>

        {/* ─── Stage 1: LIVE CAMERA & RUNNING CAPTURE ─── */}
        {(sessionState === 'ready' || sessionState === 'running') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Header Title */}
            <div className="sb-cam-header">
              <h1 className="sb-cam-title">Studio photobooth</h1>
              <p className="sb-cam-desc">
                {sessionState === 'running'
                  ? 'Sesi otomatis sedang berlangsung. Bersiaplah untuk setiap countdown.'
                  : 'Posisikan diri Anda di depan kamera lalu tekan tombol untuk memulai sesi 4 foto.'}
              </p>
            </div>

            {/* Camera Viewfinder */}
            <CameraPreview
              ref={cameraRef}
              isStreaming={isStreaming}
              cameraError={cameraError}
              isMirrored={isMirrored}
              flashActive={flashActive}
              onStartCamera={handleStartCamera}
              onStopCamera={handleStopCamera}
            >
              {sessionState === 'running' && (
                <CountdownOverlay
                  countdown={countdown}
                  currentPhotoIndex={currentPhotoIndex}
                  totalPhotos={DEFAULT_TOTAL_PHOTOS}
                  isIntermission={isIntermission}
                />
              )}
            </CameraPreview>

            {/* Camera Control Toolbar (Only in Ready State) */}
            {sessionState === 'ready' && (
              <div className="sb-cam-controls">
                {/* Mirror Toggle Button */}
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => setIsMirrored(!isMirrored)}
                  title="Cerminkan tampilan kamera"
                >
                  <Icon name="refresh" size={16} />
                  <span>{isMirrored ? 'Cermin: Aktif' : 'Cermin: Mati'}</span>
                </button>

                {/* Primary Start Session Button */}
                <button
                  type="button"
                  className="sb-btn-primary"
                  onClick={handleStartSession}
                  disabled={!isStreaming}
                  style={{ height: 48, padding: '0 32px' }}
                >
                  <Icon name="camera" size={18} />
                  <span>Mulai sesi foto (4 foto)</span>
                </button>

                {/* Camera Power Toggle Button */}
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => {
                    if (isStreaming) {
                      cameraRef.current?.stopStream();
                    } else {
                      cameraRef.current?.startStream();
                    }
                  }}
                >
                  <Icon name={isStreaming ? 'x' : 'camera'} size={16} />
                  <span>{isStreaming ? 'Matikan kamera' : 'Nyalakan kamera'}</span>
                </button>
              </div>
            )}

            {/* Pose Tips Card */}
            {sessionState === 'ready' && (
              <div className="sb-cam-tips">
                <Icon name="timer" size={16} style={{ color: 'var(--accent)' }} />
                <span>
                  Sesi memotret 4 foto berturut-turut dengan jeda countdown 3 detik.
                </span>
              </div>
            )}
          </div>
        )}

        {/* ─── Stage 2: PHOTO REVIEW ─── */}
        {sessionState === 'review' && (
          <PhotoReview
            photos={photos}
            onRetake={handleRetake}
            onContinue={handleReviewContinue}
          />
        )}

        {/* ─── Stage 3: DIP PHOTO EDITOR ─── */}
        {sessionState === 'editor' && (
          <PhotoEditor
            originalPhotos={photos}
            onBack={handleEditorBack}
            onContinueToStrip={handleEditorContinueToStrip}
          />
        )}

        {/* ─── Stage 4: PHOTO STRIP COMPOSER ─── */}
        {sessionState === 'composer' && (
          <PhotoStripComposer
            photos={editedPhotos.length > 0 ? editedPhotos : photos}
            onBack={handleComposerBack}
            onContinueToPreview={handleComposerContinueToPreview}
          />
        )}

        {/* ─── Stage 5: FINAL STRIP PREVIEW & DOWNLOAD ─── */}
        {sessionState === 'preview' && (
          <FinalStripPreview
            stripDataUrl={stripDataUrl}
            originalPhotos={photos}
            editedPhotos={editedPhotos}
            templateName={composerMetadata.template}
            backgroundColor={composerMetadata.bgColor}
            caption={composerMetadata.caption}
            onBackToComposer={() => setSessionState('composer')}
            onBackToEditor={() => setSessionState('editor')}
            onNewSession={handleRetake}
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
}
