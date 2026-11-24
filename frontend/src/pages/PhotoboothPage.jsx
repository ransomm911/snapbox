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

const STUDIO_STEPS = [
  { num: 1, label: 'Kamera' },
  { num: 2, label: 'Edit' },
  { num: 3, label: 'Strip' },
  { num: 4, label: 'Unduh' },
];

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
    frameLabel: 'Klasik Editorial',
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

  const getActiveStep = () => {
    switch (sessionState) {
      case 'ready':
      case 'running':
      case 'review':
        return 1;
      case 'editor':
        return 2;
      case 'composer':
        return 3;
      case 'preview':
        return 4;
      default:
        return 1;
    }
  };

  const activeStep = getActiveStep();
  const capturedCount = photos.length;
  const activeSlotIndex =
    sessionState === 'running'
      ? isIntermission
        ? Math.min(capturedCount, DEFAULT_TOTAL_PHOTOS - 1)
        : currentPhotoIndex
      : -1;
  const hudFrameNum =
    sessionState === 'running'
      ? Math.min(isIntermission ? capturedCount : currentPhotoIndex + 1, DEFAULT_TOTAL_PHOTOS)
      : capturedCount;
  const hudFrameLabel = `FRAME 0${hudFrameNum} / 0${DEFAULT_TOTAL_PHOTOS}`;

  const hudOverlay = (
    <div className="sb-cam-hud" aria-hidden="true">
      <span className={`sb-cam-hud-badge ${sessionState === 'running' ? 'is-rec' : ''}`.trim()}>
        {sessionState === 'running' ? (
          <>
            <span className="sb-hud-rec-dot" />
            <span>
              REC ●{' '}
              {isIntermission
                ? 'NEXT'
                : countdown > 0
                ? `0${countdown}S`
                : 'SNAP'}
            </span>
          </>
        ) : (
          <span>READY · 16:9</span>
        )}
      </span>
      <span className="sb-cam-hud-badge">{hudFrameLabel}</span>
    </div>
  );

  return (
    <div className="sb-cam-page">
      <div className="sb-cam-container">
        {/* Top Navigation & 4-Stage Visual Stepper */}
        <div className="sb-cam-topbar">
          <button
            type="button"
            className="sb-cam-backlink"
            onClick={() => navigate(isGuest ? '/login' : '/dashboard')}
            title={isGuest ? 'Kembali ke halaman masuk' : 'Kembali ke dashboard'}
          >
            <Icon name="arrow-left" size={16} />
            <span>{isGuest ? 'Kembali' : 'Dashboard'}</span>
          </button>

          <div className="sb-stepper" role="list" aria-label="Tahapan studio photobooth">
            {STUDIO_STEPS.map((step, idx) => {
              const isCompleted = step.num < activeStep;
              const isActive = step.num === activeStep;
              return (
                <div key={step.num} className="sb-stepper-group" role="listitem">
                  <div
                    className={`sb-step-item ${isActive ? 'is-active' : ''} ${
                      isCompleted ? 'is-completed' : ''
                    }`.trim()}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <span className="sb-step-dot">
                      {isCompleted ? <Icon name="check" size={11} strokeWidth={2.5} /> : step.num}
                    </span>
                    <span className="sb-step-label">{step.label}</span>
                  </div>
                  {idx < STUDIO_STEPS.length - 1 && (
                    <span
                      className={`sb-step-connector ${isCompleted ? 'is-completed' : ''}`.trim()}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── Stage 1: LIVE CAMERA & RUNNING CAPTURE (2-Column Live Contact Sheet) ─── */}
        {(sessionState === 'ready' || sessionState === 'running') && (
          <div className="sb-cam-stage-wrap">
            {/* Editorial Header Title */}
            <div className="sb-cam-header">
              <h1 className="sb-cam-title">
                Studio <em className="sb-serif-italic">photobooth.</em>
              </h1>
              <p className="sb-cam-desc">
                {sessionState === 'running'
                  ? 'Sesi otomatis sedang berlangsung. Bersiaplah untuk setiap countdown.'
                  : 'Posisikan diri Anda di depan kamera lalu tekan tombol untuk memulai sesi 4 foto.'}
              </p>
            </div>

            <div className="sb-cam-studio-grid">
              {/* Left Column: Viewfinder & Controls */}
              <div className="sb-cam-stage-main">
                <CameraPreview
                  ref={cameraRef}
                  isStreaming={isStreaming}
                  cameraError={cameraError}
                  isMirrored={isMirrored}
                  flashActive={flashActive}
                  hud={hudOverlay}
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
                      className="sb-btn-secondary sb-cam-btn-secondary"
                      onClick={() => setIsMirrored(!isMirrored)}
                      title="Cerminkan tampilan kamera"
                    >
                      <Icon name="refresh" size={16} />
                      <span>{isMirrored ? 'Cermin: Aktif' : 'Cermin: Mati'}</span>
                    </button>

                    {/* Primary Start Session Button */}
                    <button
                      type="button"
                      className="sb-btn-primary sb-btn-vermilion sb-cam-btn-start"
                      onClick={handleStartSession}
                      disabled={!isStreaming}
                    >
                      <Icon name="camera" size={18} />
                      <span>Mulai sesi foto (4 foto)</span>
                    </button>

                    {/* Camera Power Toggle Button */}
                    <button
                      type="button"
                      className="sb-btn-secondary sb-cam-btn-secondary"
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
              </div>

              {/* Right Column: Live 4-Slot Contact Sheet */}
              <aside className="sb-contact-sheet" aria-label="Live Contact Sheet">
                <div className="sb-contact-sheet-head">
                  <span className="sb-mono-label sb-contact-sheet-title">CONTACT SHEET</span>
                  <span className="sb-mono-label sb-contact-sheet-count">
                    {capturedCount} / {DEFAULT_TOTAL_PHOTOS} TERTANGKAP
                  </span>
                </div>

                <div className="sb-contact-grid">
                  {Array.from({ length: DEFAULT_TOTAL_PHOTOS }).map((_, idx) => {
                    const photoUrl = photos[idx];
                    const isCaptured = Boolean(photoUrl);
                    const isRecording = !isCaptured && sessionState === 'running' && idx === activeSlotIndex;
                    const slotNum = `0${idx + 1}`;

                    return (
                      <div
                        key={idx}
                        className={`sb-contact-slot ${isCaptured ? 'is-captured' : ''} ${
                          isRecording ? 'is-recording' : ''
                        }`.trim()}
                        data-slot-index={idx}
                      >
                        <span className="sb-contact-slot-num">{slotNum}</span>

                        {isCaptured ? (
                          <>
                            <img
                              src={photoUrl}
                              alt={`Pose ${idx + 1}`}
                              className="sb-contact-slot-img"
                            />
                            <span className="sb-contact-slot-check" aria-hidden="true">
                              <Icon name="check" size={10} strokeWidth={2.5} />
                            </span>
                          </>
                        ) : isRecording ? (
                          <div className="sb-contact-slot-rec">
                            <span className="sb-hud-rec-dot" />
                            <span>MEREKAM...</span>
                          </div>
                        ) : (
                          <Icon name="camera" size={18} className="sb-contact-slot-icon" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="sb-contact-sheet-foot">
                  <span>COUNTDOWN 3D · 4 POSE AUTO · 1280×720 FULL-RES</span>
                </div>
              </aside>
            </div>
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
            frameLabel={composerMetadata.frameLabel}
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
