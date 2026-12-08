/**
 * Client-side Google Drive API v3 integration using in-memory OAuth tokens.
 * Access tokens are NEVER persisted in localStorage or sessionStorage.
 */

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

export type DriveVideoUploadStage =
  | 'idle'
  | 'initializing'
  | 'uploading'
  | 'sharing'
  | 'saving'
  | 'done'
  | 'error';

export interface UploadedDriveVideoResult {
  driveFileId: string;
  embedUrl: string;
  driveViewUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  sharingEnabled: boolean;
  sharingWarning?: string;
}

let cachedDriveAccessToken: string | null = null;

export function setDriveAccessToken(token: string | null): void {
  cachedDriveAccessToken = token && token.trim().length > 0 ? token.trim() : null;
}

export function getDriveAccessToken(): string | null {
  return cachedDriveAccessToken;
}

export function clearDriveAccessToken(): void {
  cachedDriveAccessToken = null;
}

export function hasDriveAccessToken(): boolean {
  return Boolean(cachedDriveAccessToken);
}

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = (input || '').trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{10,120}$/.test(trimmed)) {
    return trimmed;
  }

  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]{10,120})(?:[/?#]|$)/i,
    /[?&]id=([a-zA-Z0-9_-]{10,120})(?:[&#]|$)/i,
    /\/d\/([a-zA-Z0-9_-]{10,120})(?:[/?#]|$)/i,
  ];

  for (const regex of patterns) {
    const match = regex.exec(trimmed);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export function buildGoogleDriveVideoUrls(fileId: string): {
  driveFileId: string;
  embedUrl: string;
  driveViewUrl: string;
} {
  const cleanId = fileId.trim();
  return {
    driveFileId: cleanId,
    embedUrl: `https://drive.google.com/file/d/${cleanId}/preview`,
    driveViewUrl: `https://drive.google.com/file/d/${cleanId}/view`,
  };
}

export function validateVideoFileForDrive(file: File): string | null {
  if (!file) {
    return 'Please choose a video file to upload.';
  }
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  const hasVideoExtension = /\.(mp4|mov|webm|m4v|mkv|avi)$/i.test(name);
  if (!type.startsWith('video/') && !hasVideoExtension) {
    return 'Unsupported file type. Please choose an MP4, MOV, or WebM video file.';
  }
  if (file.size <= 0) {
    return 'The selected video file appears to be empty.';
  }
  const maxBytes = 500 * 1024 * 1024; // 500 MB safe browser upload limit
  if (file.size > maxBytes) {
    return 'Video size exceeds 500 MB. Please compress the clip or paste an existing Google Drive share link.';
  }
  return null;
}

function resolveVideoMimeType(file: File): string {
  if (file.type && /^video\/[a-zA-Z0-9.+_-]+$/.test(file.type)) {
    return file.type;
  }
  const lower = (file.name || '').toLowerCase();
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  if (lower.endsWith('.m4v')) return 'video/x-m4v';
  if (lower.endsWith('.mkv')) return 'video/x-matroska';
  return 'video/mp4';
}

function uploadBlobWithProgress(
  uploadUrl: string,
  file: File,
  mimeType: string,
  onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void
): Promise<{ id?: string; name?: string; mimeType?: string; size?: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl, true);
    xhr.setRequestHeader('Content-Type', mimeType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress?.(percent, event.loaded, event.total);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100, file.size, file.size);
        try {
          const parsed = JSON.parse(xhr.responseText || '{}') as {
            id?: string;
            name?: string;
            mimeType?: string;
            size?: string;
          };
          resolve(parsed);
        } catch {
          reject(new Error('Google Drive returned an unexpected response after upload.'));
        }
        return;
      }

      if (xhr.status === 401 || xhr.status === 403) {
        clearDriveAccessToken();
        reject(
          new Error(
            'Google Drive authorization expired or lacks permission. Please click "Connect Google Drive" and try again.'
          )
        );
        return;
      }

      reject(new Error(`Google Drive upload failed (HTTP ${xhr.status}).`));
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading video to Google Drive.'));
    };

    xhr.onabort = () => {
      reject(new Error('Video upload was cancelled.'));
    };

    xhr.send(file);
  });
}

export async function uploadVideoToGoogleDrive(
  file: File,
  options?: {
    title?: string;
    onStage?: (stage: DriveVideoUploadStage, detail?: string) => void;
    onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
  }
): Promise<UploadedDriveVideoResult> {
  const validationError = validateVideoFileForDrive(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const accessToken = getDriveAccessToken();
  if (!accessToken) {
    throw new Error(
      'Google Drive is not connected yet. Click "Sign in with Google" to grant video upload permission.'
    );
  }

  const mimeType = resolveVideoMimeType(file);
  const displayName = (options?.title || file.name || 'sanduwara-video')
    .trim()
    .slice(0, 140);

  options?.onStage?.('initializing', `Preparing resumable Google Drive upload for ${file.name}...`);

  const initResponse = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': mimeType,
        'X-Upload-Content-Length': String(file.size),
      },
      body: JSON.stringify({
        name: displayName,
        mimeType,
        description: 'Sanduwara Lanka (PVT) LTD — Website Video Showcase',
      }),
    }
  );

  if (initResponse.status === 401 || initResponse.status === 403) {
    clearDriveAccessToken();
    throw new Error(
      'Google Drive authorization expired. Click "Sign in with Google" to reconnect Google Drive.'
    );
  }

  if (!initResponse.ok) {
    const errText = await initResponse.text().catch(() => '');
    throw new Error(
      `Could not start Google Drive upload (${initResponse.status})${
        errText ? `: ${errText.slice(0, 140)}` : '.'
      }`
    );
  }

  const resumableUrl = initResponse.headers.get('location');
  if (!resumableUrl) {
    throw new Error('Google Drive did not return a resumable upload session URL.');
  }

  options?.onStage?.('uploading', `Uploading ${file.name} directly to your Google Drive...`);
  const uploadedMeta = await uploadBlobWithProgress(
    resumableUrl,
    file,
    mimeType,
    options?.onProgress
  );

  const fileId = uploadedMeta.id?.trim();
  if (!fileId) {
    throw new Error('Google Drive upload completed without a file ID.');
  }

  options?.onStage?.('sharing', 'Enabling public viewer access so website visitors can play the video...');
  let sharingEnabled = false;
  let sharingWarning: string | undefined;

  try {
    const permRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'reader',
          type: 'anyone',
        }),
      }
    );
    if (permRes.ok) {
      sharingEnabled = true;
    } else {
      sharingWarning =
        'Video uploaded to Google Drive, but public viewer sharing could not be set automatically. Set sharing to "Anyone with the link" inside Google Drive so all visitors can view it.';
    }
  } catch {
    sharingWarning =
      'Video uploaded to Google Drive, but public viewer sharing could not be verified automatically.';
  }

  const urls = buildGoogleDriveVideoUrls(fileId);
  return {
    ...urls,
    mimeType,
    fileSizeBytes: Math.max(0, Math.round(Number(uploadedMeta.size) || file.size)),
    sharingEnabled,
    sharingWarning,
  };
}

export async function deleteVideoFromGoogleDrive(driveFileId: string): Promise<void> {
  const cleanId = extractGoogleDriveFileId(driveFileId);
  if (!cleanId) {
    throw new Error('Invalid Google Drive file ID.');
  }

  const accessToken = getDriveAccessToken();
  if (!accessToken) {
    throw new Error(
      'Google Drive authorization is required to delete the file from Drive. Please click "Sign in with Google" first.'
    );
  }

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(cleanId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (res.status === 404) {
    return; // Already removed from Drive
  }
  if (res.status === 401 || res.status === 403) {
    clearDriveAccessToken();
    throw new Error(
      'Google Drive permission expired or file was not uploaded by this app. Click "Sign in with Google" to reconnect.'
    );
  }
  if (!res.ok) {
    throw new Error(`Failed to remove file from Google Drive (HTTP ${res.status}).`);
  }
}
