import React, { useState } from 'react';
import { MatIcon } from './MatIcon';
import {
  SITE_VIDEO_CATEGORY_OPTIONS,
  formatVideoSizeLabel,
  type SiteVideoCategory,
  type SiteVideoRecord,
} from '../lib/admin';
import { useFirebase } from '../hooks/useFirebase';
import {
  extractGoogleDriveFileId,
  type DriveVideoUploadStage,
} from '../services/google-drive';
import { VideoPlayer } from './VideoPlayer';

interface AdminDriveVideosPanelProps {
  videos: SiteVideoRecord[];
  formatDate: (iso?: string, showTime?: boolean) => string;
}

const DRIVE_UPLOAD_STEPS: {
  key: 'initializing' | 'uploading' | 'sharing' | 'done';
  label: string;
}[] = [
  { key: 'initializing', label: '1. Prepare' },
  { key: 'uploading', label: '2. Upload' },
  { key: 'sharing', label: '3. Public Link' },
  { key: 'done', label: '4. Published' },
];

export const AdminDriveVideosPanel: React.FC<AdminDriveVideosPanelProps> = ({
  videos,
  formatDate,
}) => {
  const firebase = useFirebase();

  const [modeTab, setModeTab] = useState<'upload' | 'link'>('upload');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SiteVideoCategory>('Operations & Yard');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [driveUrlOrId, setDriveUrlOrId] = useState('');

  const [connectingDrive, setConnectingDrive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<DriveVideoUploadStage>('idle');
  const [uploadDetail, setUploadDetail] = useState('');
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [warningMsg, setWarningMsg] = useState('');

  // Custom modal confirmation state for deleting videos (never uses window.confirm)
  const [pendingDeleteVideo, setPendingDeleteVideo] =
    useState<SiteVideoRecord | null>(null);
  const [alsoDeleteFromDrive, setAlsoDeleteFromDrive] = useState(false);
  const [deletingVideoId, setDeletingVideoId] = useState('');
  const [deleteModalError, setDeleteModalError] = useState('');
  const [togglingVideoId, setTogglingVideoId] = useState('');

  const handleConnectDrive = async () => {
    setErrorMsg('');
    setConnectingDrive(true);
    try {
      await firebase.connectGoogleDrive();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not authorize Google Drive access.'
      );
    } finally {
      setConnectingDrive(false);
    }
  };

  const handleFileChosen = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setErrorMsg('');
    setSuccessMsg('');
    setWarningMsg('');
    setUploadStage('idle');
    setUploadPercent(0);
    if (!title.trim()) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(cleanName.slice(0, 140));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setWarningMsg('');

    if (modeTab === 'link') {
      const cleanId = extractGoogleDriveFileId(driveUrlOrId);
      if (!cleanId) {
        setErrorMsg(
          'Please paste a valid Google Drive video link (e.g. https://drive.google.com/file/d/.../view).'
        );
        return;
      }
      setUploading(true);
      try {
        await firebase.createLinkedSiteVideo({
          title,
          description,
          category,
          driveUrlOrId,
          published,
        });
        setTitle('');
        setDescription('');
        setDriveUrlOrId('');
        setSuccessMsg('Google Drive video linked and synced to website.');
        window.setTimeout(() => setSuccessMsg(''), 4500);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to link Google Drive video.'
        );
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!selectedFile) {
      setErrorMsg('Please select or drop an MP4, MOV, or WebM video file first.');
      return;
    }

    setUploading(true);
    setUploadPercent(0);
    setUploadedBytes(0);
    setTotalBytes(selectedFile.size);

    try {
      const res = await firebase.uploadAndCreateSiteVideo({
        file: selectedFile,
        title,
        description,
        category,
        published,
        onStage: (stage, detail) => {
          setUploadStage(stage);
          if (detail) setUploadDetail(detail);
        },
        onProgress: (percent, loaded, total) => {
          setUploadPercent(percent);
          setUploadedBytes(loaded);
          setTotalBytes(total);
        },
      });

      setSelectedFile(null);
      setTitle('');
      setDescription('');
      setSuccessMsg(
        'Video uploaded to your Google Drive and published live on the site.'
      );
      if (res.sharingWarning) {
        setWarningMsg(res.sharingWarning);
      }
      window.setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setUploadStage('error');
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Drive video upload failed.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePublished = async (video: SiteVideoRecord) => {
    setTogglingVideoId(video.id);
    setErrorMsg('');
    try {
      await firebase.updateSiteVideo(video.id, { published: !video.published });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update video visibility.'
      );
    } finally {
      setTogglingVideoId('');
    }
  };

  const openDeleteConfirmation = (video: SiteVideoRecord) => {
    setDeleteModalError('');
    setAlsoDeleteFromDrive(false);
    setPendingDeleteVideo(video);
  };

  const confirmDeleteVideo = async () => {
    if (!pendingDeleteVideo) return;
    if (alsoDeleteFromDrive && !firebase.driveConnected) {
      setDeleteModalError(
        'Please sign in with Google below first to remove the file from Google Drive, or uncheck "Also delete file from Google Drive".'
      );
      return;
    }

    setDeleteModalError('');
    setDeletingVideoId(pendingDeleteVideo.id);
    try {
      await firebase.deleteSiteVideo(pendingDeleteVideo.id, {
        driveFileId: pendingDeleteVideo.driveFileId,
        alsoDeleteFromDrive,
      });
      setPendingDeleteVideo(null);
    } catch (err) {
      setDeleteModalError(
        err instanceof Error ? err.message : 'Failed to delete video.'
      );
    } finally {
      setDeletingVideoId('');
    }
  };

  const stageOrder: Record<DriveVideoUploadStage, number> = {
    idle: -1,
    initializing: 0,
    uploading: 1,
    sharing: 2,
    saving: 2,
    done: 3,
    error: 1,
  };
  const activeStageIdx = stageOrder[uploadStage];

  return (
    <div className="space-y-6">
      {/* GOOGLE DRIVE CONNECTION STATUS BANNER */}
      <div className="rounded-2xl bg-white border border-[#10281E]/12 p-5 warm-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              firebase.driveConnected
                ? 'bg-[#E5EFE8] text-[#1E8E5A]'
                : 'bg-[#D49A45]/15 text-[#8C5828]'
            }`}
          >
            <MatIcon className="!w-5 !h-5 !text-[22px]">
              {firebase.driveConnected ? 'cloud_done' : 'add_to_drive'}
            </MatIcon>
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-display font-semibold text-[#10281E]">
                Google Drive Video Storage
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  firebase.driveConnected
                    ? 'bg-[#E5EFE8] text-[#1E8E5A]'
                    : 'bg-[#D49A45]/20 text-[#8C5828]'
                }`}
              >
                {firebase.driveConnected
                  ? 'Google Drive Connected'
                  : 'Connect Google Drive to Upload'}
              </span>
            </div>
            <p className="text-xs text-[#485E50] leading-relaxed max-w-2xl">
              Upload operation, sorting, or product videos directly to your Google
              Drive and embed them cleanly across the Sanduwara Lanka website.
              {!firebase.driveConnected &&
                ' Sign in with Google once per session to authorize direct file uploads.'}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2.5">
          {firebase.driveConnected ? (
            <button
              type="button"
              onClick={handleConnectDrive}
              disabled={connectingDrive}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#10281E]/15 bg-[#F9F6F0] hover:bg-[#EFE8DC] text-xs font-semibold text-[#10281E] transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px]">refresh</MatIcon>
              <span>{connectingDrive ? 'Connecting...' : 'Refresh Drive Auth'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConnectDrive}
              disabled={connectingDrive}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {connectingDrive ? 'Connecting...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* MAIN GRID: LEFT UPLOAD / LINK FORM + RIGHT VIDEO LIBRARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#10281E]/12 p-6 sm:p-7 warm-card-shadow">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#10281E]/10">
            <h3 className="text-xl font-display font-semibold text-[#10281E]">
              Add Website Video
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EFE8DC] text-[#10281E] text-[11px] font-semibold">
              Google Drive
            </span>
          </div>

          {/* MODE SWITCHER */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-[#F4EFE6] p-1 border border-[#10281E]/10">
            <button
              type="button"
              onClick={() => {
                setModeTab('upload');
                setErrorMsg('');
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                modeTab === 'upload'
                  ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                  : 'text-[#485E50] hover:text-[#10281E]'
              }`}
            >
              Upload Video File
            </button>
            <button
              type="button"
              onClick={() => {
                setModeTab('link');
                setErrorMsg('');
              }}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                modeTab === 'link'
                  ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                  : 'text-[#485E50] hover:text-[#10281E]'
              }`}
            >
              Paste Drive Link
            </button>
          </div>

          <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
            {errorMsg && (
              <div className="rounded-xl bg-[#9E3B24]/10 border border-[#9E3B24]/25 px-3.5 py-3 text-xs text-[#9E3B24] space-y-2.5">
                <p className="font-medium leading-relaxed">{errorMsg}</p>
                {(errorMsg.includes('403') ||
                  errorMsg.includes('Testing mode') ||
                  errorMsg.includes('access_denied') ||
                  errorMsg.includes('verification')) && (
                  <div className="rounded-lg bg-white/90 border border-[#9E3B24]/20 p-3 text-[11px] text-[#1C2A21] space-y-2">
                    <p className="font-semibold text-[#10281E]">
                      How to enable direct Drive uploads for team admins (e.g. cnishamal@gmail.com):
                    </p>
                    <ol className="list-decimal pl-4 space-y-1 text-[#485E50]">
                      <li>
                        Open{' '}
                        <a
                          href="https://console.cloud.google.com/auth/audience?project=gen-lang-client-0009633518"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#10281E] underline"
                        >
                          Google Cloud OAuth Audience Settings
                        </a>{' '}
                        logged in as the project owner (<span className="font-mono">chethiyabandara0001@gmail.com</span>).
                      </li>
                      <li>
                        Under <strong>Test users</strong>, click <strong>Add users</strong> and add{' '}
                        <span className="font-mono font-semibold text-[#10281E]">cnishamal@gmail.com</span>.
                      </li>
                    </ol>
                    <button
                      type="button"
                      onClick={() => {
                        setModeTab('link');
                        setErrorMsg('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10281E] text-[#F9F6F0] text-[11px] font-semibold"
                    >
                      <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">link</MatIcon>
                      <span>Use &ldquo;Paste Drive Link&rdquo; Right Now</span>
                    </button>
                  </div>
                )}
              </div>
            )}
            {successMsg && (
              <div className="rounded-xl bg-[#E5EFE8] border border-[#1E8E5A]/30 px-3.5 py-2.5 text-xs text-[#10281E] font-semibold">
                {successMsg}
              </div>
            )}
            {warningMsg && (
              <div className="rounded-xl bg-[#D49A45]/15 border border-[#D49A45]/40 px-3.5 py-2.5 text-xs text-[#6E451D]">
                {warningMsg}
              </div>
            )}

            {modeTab === 'upload' ? (
              <div className="space-y-3">
                {!firebase.driveConnected && (
                  <div className="rounded-xl bg-[#F9F6F0] border border-[#D49A45]/45 p-3.5 space-y-2.5">
                    <p className="text-xs font-semibold text-[#10281E]">
                      Step 1: Authorize Google Drive Upload
                    </p>
                    <p className="text-[11px] text-[#485E50] leading-relaxed">
                      Click Sign in with Google above (or below) so this browser can
                      upload video files straight into your Google Drive.
                    </p>
                    <button
                      type="button"
                      onClick={handleConnectDrive}
                      disabled={connectingDrive}
                      className="gsi-material-button"
                    >
                      <div className="gsi-material-button-state" />
                      <div className="gsi-material-button-content-wrapper">
                        <div className="gsi-material-button-icon">
                          <svg
                            version="1.1"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 48 48"
                            style={{ display: 'block' }}
                          >
                            <path
                              fill="#EA4335"
                              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                            />
                            <path
                              fill="#4285F4"
                              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                            />
                            <path
                              fill="#34A853"
                              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                            />
                            <path fill="none" d="M0 0h48v48H0z" />
                          </svg>
                        </div>
                        <span className="gsi-material-button-contents">
                          {connectingDrive ? 'Connecting...' : 'Sign in with Google'}
                        </span>
                      </div>
                    </button>
                  </div>
                )}

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileChosen(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-[#10281E] bg-[#E5EFE8]/60'
                      : 'border-[#10281E]/25 bg-[#F9F6F0] hover:border-[#10281E]/50'
                  }`}
                >
                  <MatIcon className="!w-7 !h-7 !text-[26px] text-[#8C5828] mb-1.5">
                    video_call
                  </MatIcon>
                  <span className="text-xs font-semibold text-[#10281E]">
                    {selectedFile
                      ? `${selectedFile.name} (${formatVideoSizeLabel(selectedFile.size)})`
                      : 'Drag & drop video here, or click to select'}
                  </span>
                  <span className="text-[11px] text-[#485E50] mt-1">
                    MP4, MOV, or WebM · Up to 500 MB · Saved directly in Google Drive
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm"
                    onChange={(e) => handleFileChosen(e.target.files?.[0])}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>

                {/* LIVE UPLOAD STAGE & PROGRESS TRACKER */}
                <div className="rounded-xl border border-[#10281E]/15 bg-[#F9F6F0] p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#485E50]">
                      Google Drive Upload Progress
                    </span>
                    <span className="text-[11px] font-bold text-[#10281E]">
                      {uploading || uploadStage === 'done'
                        ? `${uploadPercent}%`
                        : 'Ready'}
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-white border border-[#10281E]/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        uploadStage === 'error'
                          ? 'bg-[#B33922]'
                          : uploadStage === 'done'
                            ? 'bg-[#1E8E5A]'
                            : 'bg-[#225D2B]'
                      }`}
                      style={{ width: `${uploadPercent}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {DRIVE_UPLOAD_STEPS.map((step, idx) => {
                      const isDone =
                        uploadStage === 'done' ||
                        (activeStageIdx > idx && uploadStage !== 'error');
                      const isCurrent =
                        uploadStage !== 'done' &&
                        uploadStage !== 'error' &&
                        activeStageIdx === idx;
                      const isFailed = uploadStage === 'error' && idx === 1;

                      return (
                        <div
                          key={step.key}
                          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold border ${
                            isDone
                              ? 'bg-[#E5EFE8] border-[#1E8E5A]/30 text-[#10281E]'
                              : isCurrent
                                ? 'bg-[#D49A45]/15 border-[#D49A45]/45 text-[#6E451D]'
                                : isFailed
                                  ? 'bg-[#B33922]/10 border-[#B33922]/30 text-[#B33922]'
                                  : 'bg-white border-[#10281E]/10 text-[#485E50]'
                          }`}
                        >
                          <MatIcon
                            className={`!w-3.5 !h-3.5 !text-[13px] shrink-0 ${
                              isCurrent ? 'animate-spin' : ''
                            }`}
                          >
                            {isDone
                              ? 'check_circle'
                              : isFailed
                                ? 'error'
                                : isCurrent
                                  ? 'sync'
                                  : 'radio_button_unchecked'}
                          </MatIcon>
                          <span className="truncate">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#485E50] leading-snug">
                    {uploadStage === 'uploading' && totalBytes > 0
                      ? `Uploading ${formatVideoSizeLabel(uploadedBytes)} / ${formatVideoSizeLabel(totalBytes)}...`
                      : uploadDetail ||
                        'Videos are uploaded straight from your browser to Google Drive with resumable chunk transfer.'}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <label className="text-xs font-semibold text-[#10281E] block mb-1">
                  Google Drive Share Link or File ID *
                </label>
                <input
                  type="text"
                  required
                  value={driveUrlOrId}
                  onChange={(e) => setDriveUrlOrId(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                />
                <p className="mt-1 text-[11px] text-[#485E50]">
                  Ensure sharing on that Drive file is set to &ldquo;Anyone with the
                  link (Viewer)&rdquo; so public website visitors can watch it.
                </p>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-[#10281E] block mb-1">
                Video Title *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Husk Cutting & Sun-Drying Yard Walkthrough"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#10281E] block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SiteVideoCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
              >
                {SITE_VIDEO_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#10281E] block mb-1">
                Short Caption (Optional)
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what buyers see in this clip (grading, moisture prep, baling, container loading)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#10281E] cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-[#10281E]/30 text-[#10281E] focus:ring-[#10281E]"
              />
              <span>Publish immediately on public Home &amp; Process pages</span>
            </label>

            <button
              type="submit"
              disabled={uploading || (modeTab === 'upload' && !firebase.driveConnected)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] disabled:opacity-50 text-[#F9F6F0] text-xs sm:text-sm font-semibold transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[17px]">
                {modeTab === 'upload' ? 'cloud_upload' : 'link'}
              </MatIcon>
              <span>
                {uploading
                  ? modeTab === 'upload'
                    ? `Uploading (${uploadPercent}%)...`
                    : 'Linking Video...'
                  : modeTab === 'upload'
                    ? 'Upload to Google Drive & Save'
                    : 'Save Linked Video'}
              </span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: UPLOADED / LINKED VIDEOS LIST */}
        <div className="lg:col-span-7 space-y-4">
          {videos.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#10281E]/10 p-10 text-center space-y-2.5 warm-card-shadow">
              <MatIcon className="!w-9 !h-9 !text-[34px] text-[#8C5828] mx-auto">
                ondemand_video
              </MatIcon>
              <h3 className="text-lg font-display font-semibold text-[#10281E]">
                No Website Videos Published Yet
              </h3>
              <p className="text-xs sm:text-sm text-[#485E50] max-w-md mx-auto">
                Upload a video to Google Drive on the left to automatically showcase
                it on your Home and Process pages.
              </p>
            </div>
          ) : (
            videos.map((video) => (
              <article
                key={video.id}
                className="rounded-2xl bg-white border border-[#10281E]/12 p-5 sm:p-6 warm-card-shadow space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#EFE8DC] text-[#10281E] text-xs font-semibold">
                      {video.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        video.published
                          ? 'bg-[#E5EFE8] text-[#1E8E5A]'
                          : 'bg-[#F4EFE6] text-[#485E50]'
                      }`}
                    >
                      {video.published ? 'Live on Website' : 'Draft / Hidden'}
                    </span>
                    <span className="text-[11px] text-[#485E50]">
                      {formatVideoSizeLabel(video.fileSizeBytes)} ·{' '}
                      {formatDate(video.createdAtIso)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={togglingVideoId === video.id}
                      onClick={() => handleTogglePublished(video)}
                      className="px-3 py-1 rounded-lg border border-[#10281E]/15 text-xs font-semibold text-[#10281E] hover:bg-[#10281E]/5 disabled:opacity-50"
                    >
                      {video.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <a
                      href={video.driveViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#10281E]/15 text-xs font-semibold text-[#10281E] hover:bg-[#10281E]/5"
                      title="View file in Google Drive"
                    >
                      <MatIcon className="!w-3.5 !h-3.5 !text-[15px]">
                        open_in_new
                      </MatIcon>
                      <span>Drive</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => openDeleteConfirmation(video)}
                      className="p-1.5 rounded-lg text-[#9E3B24] hover:bg-[#9E3B24]/10"
                      title="Delete video"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">
                        delete_outline
                      </MatIcon>
                    </button>
                  </div>
                </div>

                <div className="aspect-video rounded-xl overflow-hidden bg-[#0F2114] border border-[#10281E]/10">
                  <VideoPlayer
                    driveFileId={video.driveFileId}
                    embedUrl={video.embedUrl}
                    title={video.title}
                    className="w-full h-full"
                  />
                </div>

                <div>
                  <h4 className="text-lg font-display font-semibold text-[#10281E]">
                    {video.title}
                  </h4>
                  {video.description && (
                    <p className="mt-1 text-xs sm:text-sm text-[#485E50] leading-relaxed">
                      {video.description}
                    </p>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* EXPLICIT CUSTOM CONFIRMATION MODAL FOR DELETING A VIDEO */}
      {pendingDeleteVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-video-modal-title"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#10281E]/15 p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#9E3B24]/12 text-[#9E3B24] flex items-center justify-center shrink-0">
                <MatIcon className="!w-5 !h-5 !text-[22px]">warning</MatIcon>
              </div>
              <div className="space-y-1">
                <h3
                  id="delete-video-modal-title"
                  className="text-lg font-display font-semibold text-[#10281E]"
                >
                  Delete &ldquo;{pendingDeleteVideo.title}&rdquo;?
                </h3>
                <p className="text-xs text-[#485E50] leading-relaxed">
                  This will remove the video from the Sanduwara Lanka website
                  catalog immediately.
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/12 p-3 text-xs text-[#10281E] cursor-pointer">
              <input
                type="checkbox"
                checked={alsoDeleteFromDrive}
                onChange={(e) => {
                  setAlsoDeleteFromDrive(e.target.checked);
                  setDeleteModalError('');
                }}
                className="mt-0.5 rounded border-[#10281E]/30 text-[#9E3B24] focus:ring-[#9E3B24]"
              />
              <span>
                Also permanently delete this file from my{' '}
                <strong>Google Drive</strong> (Drive ID:{' '}
                <code className="font-mono text-[11px]">
                  {pendingDeleteVideo.driveFileId.slice(0, 14)}…
                </code>
                )
              </span>
            </label>

            {alsoDeleteFromDrive && !firebase.driveConnected && (
              <div className="rounded-xl bg-[#D49A45]/12 border border-[#D49A45]/35 p-3 space-y-2">
                <p className="text-[11px] text-[#6E451D] font-medium">
                  Connect Google Drive first to remove the file from your Drive:
                </p>
                <button
                  type="button"
                  onClick={handleConnectDrive}
                  disabled={connectingDrive}
                  className="gsi-material-button"
                >
                  <div className="gsi-material-button-state" />
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        style={{ display: 'block' }}
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                        <path fill="none" d="M0 0h48v48H0z" />
                      </svg>
                    </div>
                    <span className="gsi-material-button-contents">
                      Sign in with Google
                    </span>
                  </div>
                </button>
              </div>
            )}

            {deleteModalError && (
              <p className="text-xs font-medium text-[#9E3B24]">
                {deleteModalError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={Boolean(deletingVideoId)}
                onClick={() => setPendingDeleteVideo(null)}
                className="px-4 py-2 rounded-xl border border-[#10281E]/15 text-xs font-semibold text-[#10281E] hover:bg-[#10281E]/5"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingVideoId)}
                onClick={confirmDeleteVideo}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9E3B24] hover:bg-[#822E1A] disabled:opacity-50 text-white text-xs font-semibold"
              >
                <MatIcon className="!w-4 !h-4 !text-[16px]">delete</MatIcon>
                <span>
                  {deletingVideoId ? 'Deleting...' : 'Confirm Delete'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
