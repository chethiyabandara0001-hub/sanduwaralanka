import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MatIcon } from '../components/MatIcon';
import { AdminDriveVideosPanel } from '../components/AdminDriveVideosPanel';
import {
  BUSINESS_INFO,
  MATERIALS,
  SITE_IMAGE_SLOTS,
  type MaterialFilterCategory,
  type SiteImageSlotDefinition,
} from '../lib/catalog';
import {
  INQUIRY_STATUS_OPTIONS,
  MATERIAL_FILTER_CATEGORY_OPTIONS,
  MATERIAL_STOCK_OPTIONS,
  SITE_ASSET_IMAGE_PRESETS,
  buildInquiriesCsv,
  computeAdminMetrics,
  filterAdminInquiries,
  parseMultilineList,
  slugifyMaterialName,
} from '../lib/admin';
import type {
  AdminInquiryRecord,
  AdminSection,
  InquiryStatus,
  MaterialAvailabilityRecord,
  MaterialStockStatus,
  SiteVideoRecord,
  SupplyUpdateRecord,
} from '../types';
import { useFirebase } from '../hooks/useFirebase';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const STATUS_FILTER_PILLS: { value: 'all' | InquiryStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
];

const SITE_IMAGE_PAGE_TABS: ('All' | 'Home' | 'Products' | 'About' | 'Process')[] = [
  'All',
  'Home',
  'Products',
  'About',
  'Process',
];

type ImageSourceTab = 'library' | 'url' | 'upload';

function isR2HostedUrl(url: string, publicBaseUrl?: string): boolean {
  const clean = (url || '').trim().toLowerCase();
  const base = (publicBaseUrl || '').trim().toLowerCase().replace(/\/+$/, '');
  return (
    clean.startsWith('/api/r2/') ||
    clean.includes('.r2.dev/') ||
    clean.includes('r2.cloudflarestorage.com') ||
    clean.includes('/sanduwara/') ||
    (Boolean(base) && clean.startsWith(base))
  );
}

function formatAdminError(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) {
    return fallback;
  }
  const raw = err.message || fallback;
  const trimmed = raw.trim();
  const jsonPart = trimmed.startsWith('Firestore Error:')
    ? trimmed.slice('Firestore Error:'.length).trim()
    : trimmed.startsWith('{')
      ? trimmed
      : '';

  if (jsonPart) {
    try {
      const parsed = JSON.parse(jsonPart) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.includes('Cloudflare R2 credentials')) {
          return 'Direct device upload is unavailable until Cloudflare R2 storage keys are added. Please select a photo from the Yard Photo Library or paste an HTTPS image URL.';
        }
        if (parsed.error.includes('Missing or insufficient permissions')) {
          return 'You do not have permission to save this change. Please verify your admin Google account and image URL format.';
        }
        if (
          parsed.error.toLowerCase().includes('unavailable') ||
          parsed.error.toLowerCase().includes('the client is offline')
        ) {
          return 'Could not reach Cloud Firestore right now. Please check your internet connection and try again.';
        }
        return parsed.error;
      }
    } catch {
      // ignore JSON parse failure and fall back cleanly
    }
  }
  if (raw.includes('Cloudflare R2 credentials')) {
    return 'Direct device upload needs Cloudflare R2 storage keys on the server. Use Yard Photo Library or Paste Image URL right now.';
  }
  if (
    raw.toLowerCase().includes('unavailable') ||
    raw.toLowerCase().includes('the client is offline')
  ) {
    return 'Could not reach Cloud Firestore right now. Please check your internet connection and try again.';
  }
  return raw;
}

function parseContentFieldMeta(slot: SiteImageSlotDefinition): string[] {
  const label = slot.contentLabel || '';
  const match = /\(([^)]+)\)/.exec(label);
  if (!match) return [];
  return match[1]
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

export const AdminPage: React.FC = () => {
  useDocumentTitle('Admin Console | Sanduwara Lanka (PVT) LTD');
  const firebase = useFirebase();

  const [activeSection, setActiveSection] = useState<AdminSection>('inquiries');
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialAvailabilityRecord[]>([]);
  const [updates, setUpdates] = useState<SupplyUpdateRecord[]>([]);
  const [videos, setVideos] = useState<SiteVideoRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Inquiries filter & selection state
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [materialFilter, setMaterialFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState('');
  const [updatingInquiryId, setUpdatingInquiryId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  // Material editor state
  const [editingMaterial, setEditingMaterial] =
    useState<MaterialAvailabilityRecord | null>(null);
  const [isCreatingNewMaterial, setIsCreatingNewMaterial] = useState(false);
  const [confirmDeleteMaterialSlug, setConfirmDeleteMaterialSlug] = useState('');
  const [savingMaterialSlug, setSavingMaterialSlug] = useState('');
  const [savedMaterialSlug, setSavedMaterialSlug] = useState('');
  const [syncingAllMaterials, setSyncingAllMaterials] = useState(false);
  const [materialError, setMaterialError] = useState('');
  const [matImageTab, setMatImageTab] = useState<ImageSourceTab>('library');
  const [matImageBroken, setMatImageBroken] = useState(false);

  // Material form fields
  const [matName, setMatName] = useState('');
  const [matCategory, setMatCategory] = useState('');
  const [matFilterCategory, setMatFilterCategory] =
    useState<Exclude<MaterialFilterCategory, 'All'>>('Coconut Husks');
  const [matAvailabilityStatus, setMatAvailabilityStatus] =
    useState<MaterialStockStatus>('in-stock');
  const [matHighlightBadge, setMatHighlightBadge] = useState('Direct Plantation Supply');
  const [matImage, setMatImage] = useState(
    '/assets/images/bright_hero_husks_1796530132682.jpg'
  );
  const [matImageAlt, setMatImageAlt] = useState('');
  const [matShortTagline, setMatShortTagline] = useState('');
  const [matDescription, setMatDescription] = useState('');
  const [matKeyCharacteristicsText, setMatKeyCharacteristicsText] = useState('');
  const [matCommonApplicationsText, setMatCommonApplicationsText] = useState('');
  const [matSupplyFormat, setMatSupplyFormat] = useState('');
  const [matMoq, setMatMoq] = useState('');
  const [matLeadTimeNote, setMatLeadTimeNote] = useState('');
  const [matPublished, setMatPublished] = useState(true);

  // Site Section Image Slots state
  const [imagePageFilter, setImagePageFilter] = useState<
    'All' | 'Home' | 'Products' | 'About' | 'Process'
  >('All');
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [editingImageSlot, setEditingImageSlot] =
    useState<SiteImageSlotDefinition | null>(null);
  const [savingImageSlotId, setSavingImageSlotId] = useState('');
  const [savedImageSlotId, setSavedImageSlotId] = useState('');
  const [imageSlotError, setImageSlotError] = useState('');
  const [slotImageTab, setSlotImageTab] = useState<ImageSourceTab>('library');
  const [slotImageBroken, setSlotImageBroken] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  // Site Section Image form fields
  const [slotImageUrl, setSlotImageUrl] = useState('');
  const [slotImageAlt, setSlotImageAlt] = useState('');
  const [slotContentText, setSlotContentText] = useState('');

  // Supply update state
  const [creatingUpdate, setCreatingUpdate] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadStage, setUploadStage] = useState<
    'idle' | 'optimizing' | 'uploading' | 'done' | 'error'
  >('idle');
  const [uploadStageDetail, setUploadStageDetail] = useState('');
  const [uploadedR2Message, setUploadedR2Message] = useState('');
  const [checkingR2Status, setCheckingR2Status] = useState(false);
  const [purgingBase64, setPurgingBase64] = useState(false);
  const [signInError, setSignInError] = useState('');
  const [updImageTab, setUpdImageTab] = useState<ImageSourceTab>('library');

  // Supply update form fields
  const [updTitle, setUpdTitle] = useState('');
  const [updCategory, setUpdCategory] = useState('Raw Coconut Husks');
  const [updSummary, setUpdSummary] = useState('');
  const [updAvailabilityNote, setUpdAvailabilityNote] = useState('');
  const [updImage, setUpdImage] = useState('');
  const [updImageAlt, setUpdImageAlt] = useState('');
  const [updPublished, setUpdPublished] = useState(true);

  useEffect(() => {
    const currentUser = firebase.user;
    const adminOk = firebase.isAdmin;

    if (!currentUser || !adminOk) {
      setInquiries([]);
      setMaterials([]);
      setUpdates([]);
      setVideos([]);
      return;
    }

    setLoadingData(true);
    void firebase.checkR2Status();
    void firebase.ensureInitialCatalogInFirestore();

    const unsubInquiries = firebase.subscribeInquiries(
      (records) => {
        setInquiries(records);
        setLoadingData(false);
        setSelectedInquiryId((prevId) => {
          if (!prevId && records.length > 0) {
            return records[0].id;
          }
          if (prevId && !records.some((r) => r.id === prevId)) {
            return records[0]?.id || '';
          }
          return prevId;
        });
      },
      () => {
        setLoadingData(false);
      }
    );

    const unsubMaterials = firebase.subscribeAdminMaterials((records) => {
      setMaterials(records);
    });

    const unsubUpdates = firebase.subscribeAdminSupplyUpdates((records) => {
      setUpdates(records);
    });

    const unsubVideos = firebase.subscribeAdminSiteVideos((records) => {
      setVideos(records);
    });

    return () => {
      unsubInquiries();
      unsubMaterials();
      unsubUpdates();
      unsubVideos();
    };
  }, [
    firebase.user,
    firebase.isAdmin,
    firebase.ensureInitialCatalogInFirestore,
    firebase.subscribeInquiries,
    firebase.subscribeAdminMaterials,
    firebase.subscribeAdminSupplyUpdates,
    firebase.subscribeAdminSiteVideos,
  ]);

  const metrics = useMemo(
    () => computeAdminMetrics(inquiries, materials, updates),
    [inquiries, materials, updates]
  );

  const filteredInquiries = useMemo(
    () => filterAdminInquiries(inquiries, statusFilter, searchQuery, materialFilter),
    [inquiries, statusFilter, searchQuery, materialFilter]
  );

  const selectedInquiry = useMemo(() => {
    const list = filteredInquiries;
    if (list.length === 0) return null;
    const found = list.find((item) => item.id === selectedInquiryId);
    return found || list[0];
  }, [filteredInquiries, selectedInquiryId]);

  useEffect(() => {
    if (!editingImageSlot && !editingMaterial) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editingImageSlot) {
          setEditingImageSlot(null);
          setImageSlotError('');
        }
        if (editingMaterial) {
          setEditingMaterial(null);
          setIsCreatingNewMaterial(false);
          setMaterialError('');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingImageSlot, editingMaterial]);

  const imagePageCounts = useMemo(() => {
    const counts: Record<'All' | 'Home' | 'Products' | 'About' | 'Process', number> = {
      All: SITE_IMAGE_SLOTS.length,
      Home: 0,
      Products: 0,
      About: 0,
      Process: 0,
    };
    for (const slot of SITE_IMAGE_SLOTS) {
      if (slot.page === 'Home' || slot.page === 'Products' || slot.page === 'About' || slot.page === 'Process') {
        counts[slot.page] += 1;
      }
    }
    return counts;
  }, []);

  const customizedSlotCount = useMemo(
    () =>
      SITE_IMAGE_SLOTS.filter((slot) => Boolean(firebase.siteImages[slot.slotId])).length,
    [firebase.siteImages]
  );

  const filteredImageSlots = useMemo(() => {
    const query = imageSearchQuery.trim().toLowerCase();
    return SITE_IMAGE_SLOTS.filter((slot) => {
      if (imagePageFilter !== 'All' && slot.page !== imagePageFilter) {
        return false;
      }
      if (!query) return true;
      return `${slot.title} ${slot.section} ${slot.description} ${slot.page}`
        .toLowerCase()
        .includes(query);
    });
  }, [imagePageFilter, imageSearchQuery]);

  const materialFilterNames = useMemo(
    () =>
      Array.from(
        new Set(
          firebase.liveCatalogMaterials
            .map((m) => (m.name || '').trim())
            .filter(Boolean)
        )
      ),
    [firebase.liveCatalogMaterials]
  );

  const clearFilters = () => {
    setStatusFilter('all');
    setMaterialFilter('all');
    setSearchQuery('');
  };

  const refreshAll = async () => {
    if (!firebase.user || !firebase.isAdmin) return;
    setLoadingData(true);
    try {
      const records = await firebase.fetchInquiries();
      setInquiries(records);
    } finally {
      setLoadingData(false);
    }
  };

  const setInquiryStatus = async (inquiryId: string, status: InquiryStatus) => {
    setUpdatingInquiryId(inquiryId);
    try {
      await firebase.updateInquiryStatus(inquiryId, status);
    } finally {
      setUpdatingInquiryId('');
    }
  };

  const confirmDeleteInquiry = async (inquiryId: string) => {
    setUpdatingInquiryId(inquiryId);
    try {
      await firebase.deleteInquiry(inquiryId);
      setConfirmDeleteId('');
    } finally {
      setUpdatingInquiryId('');
    }
  };

  const exportCsv = () => {
    const csv = buildInquiriesCsv(filteredInquiries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `sanduwara-lanka-inquiries-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isCoreCatalogMaterial = (slug: string): boolean => {
    return MATERIALS.some((m) => m.slug === slug);
  };

  const startNewMaterial = () => {
    setMaterialError('');
    setConfirmDeleteMaterialSlug('');
    setUploadedR2Message('');
    setUploadStage('idle');
    setUploadStageDetail('');
    setIsCreatingNewMaterial(true);

    const blankRecord: MaterialAvailabilityRecord = {
      id: '',
      slug: '',
      name: '',
      category: 'Plantation Raw Material',
      filterCategory: 'Coconut Husks',
      shortTagline: '',
      description: '',
      keyCharacteristics: [
        'Sourced from the North Western Coconut Triangle in Kurunegala',
        'Sorted and inspected prior to dispatch',
      ],
      commonApplications: [
        'Commercial processing, agricultural, and wholesale B2B supply',
      ],
      availabilityStatus: 'in-stock',
      supplyFormat: 'Compressed bales, bulk bags, or loose lorry loads',
      moq: 'Custom trade lot upon inquiry',
      leadTimeNote: 'Ready for scheduled dispatch from our Dambadeniya, Kurunegala yard.',
      image: '/assets/images/bright_hero_husks_1796530132682.jpg',
      imageAlt: '',
      highlightBadge: 'Direct Plantation Supply',
      published: true,
    };

    setEditingMaterial(blankRecord);
    setMatName(blankRecord.name);
    setMatCategory(blankRecord.category);
    setMatFilterCategory(blankRecord.filterCategory);
    setMatAvailabilityStatus(blankRecord.availabilityStatus);
    setMatHighlightBadge(blankRecord.highlightBadge);
    setMatImage(blankRecord.image);
    setMatImageAlt(blankRecord.imageAlt);
    setMatShortTagline(blankRecord.shortTagline);
    setMatDescription(blankRecord.description);
    setMatKeyCharacteristicsText(blankRecord.keyCharacteristics.join('\n'));
    setMatCommonApplicationsText(blankRecord.commonApplications.join('\n'));
    setMatSupplyFormat(blankRecord.supplyFormat);
    setMatMoq(blankRecord.moq);
    setMatLeadTimeNote(blankRecord.leadTimeNote);
    setMatPublished(blankRecord.published);
  };

  const openMaterialEditor = (mat: MaterialAvailabilityRecord) => {
    setMaterialError('');
    setConfirmDeleteMaterialSlug('');
    setIsCreatingNewMaterial(false);
    setEditingMaterial(mat);
    setMatImageBroken(false);

    const img = mat.image || '/assets/images/bright_hero_husks_1796530132682.jpg';
    setMatImage(img);
    setMatImageTab(
      img.startsWith('/assets/')
        ? 'library'
        : isR2HostedUrl(img, firebase.r2Status.publicBaseUrl)
          ? 'upload'
          : 'url'
    );
    setUploadedR2Message('');
    setUploadStage('idle');
    setUploadStageDetail('');
    if (!firebase.r2Status.configured) {
      void firebase.checkR2Status();
    }
    setMatName(mat.name);
    setMatCategory(mat.category);
    setMatFilterCategory(mat.filterCategory || 'Coconut Husks');
    setMatAvailabilityStatus(mat.availabilityStatus);
    setMatHighlightBadge(mat.highlightBadge || 'Direct Plantation Supply');
    setMatImageAlt(mat.imageAlt || mat.name);
    setMatShortTagline(mat.shortTagline || '');
    setMatDescription(mat.description || '');
    setMatKeyCharacteristicsText((mat.keyCharacteristics || []).join('\n'));
    setMatCommonApplicationsText((mat.commonApplications || []).join('\n'));
    setMatSupplyFormat(mat.supplyFormat);
    setMatMoq(mat.moq);
    setMatLeadTimeNote(mat.leadTimeNote);
    setMatPublished(mat.published);
  };

  const closeMaterialEditor = () => {
    setEditingMaterial(null);
    setIsCreatingNewMaterial(false);
    setMaterialError('');
    setUploadedR2Message('');
    setUploadStage('idle');
    setUploadStageDetail('');
    setIsDraggingPhoto(false);
  };

  const refreshR2Connection = async () => {
    setCheckingR2Status(true);
    try {
      await firebase.checkR2Status();
    } finally {
      setCheckingR2Status(false);
    }
  };

  const handleAdminSignIn = async () => {
    setSignInError('');
    try {
      await firebase.signInWithGoogle({ throwOnError: true });
    } catch (err) {
      setSignInError(
        err instanceof Error
          ? err.message
          : 'Could not complete Google Administrator sign-in.'
      );
    }
  };

  const handlePurgeBase64 = async () => {
    setPurgingBase64(true);
    try {
      await firebase.purgeBase64FromFirestore();
    } finally {
      setPurgingBase64(false);
    }
  };

  const uploadMaterialPhotoFile = async (file: File) => {
    setUploadingPhoto(true);
    setMaterialError('');
    setUploadedR2Message('');
    setUploadStage('optimizing');
    setUploadStageDetail(`Preparing ${file.name}...`);
    try {
      const uploaded = await firebase.uploadImageToR2(
        file,
        'materials',
        (stage, detail) => {
          setUploadStage(stage);
          if (detail) setUploadStageDetail(detail);
        }
      );
      setMatImage(uploaded.url);
      setMatImageBroken(false);
      setUploadStage('done');
      setUploadedR2Message(
        'Photo uploaded to Cloudflare R2. Click "Save Material Changes" below to publish.'
      );
    } catch (err) {
      const msg = formatAdminError(err, 'Could not upload the selected image.');
      setUploadStage('error');
      setUploadStageDetail(msg);
      setMaterialError(msg);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onMaterialPhotoFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await uploadMaterialPhotoFile(file);
  };

  const saveMaterial = async () => {
    const target = editingMaterial;
    if (!target) return;

    setMaterialError('');
    if (matImage.trim().startsWith('data:image/')) {
      setMaterialError(
        'Inline base64 images are not supported. Please select a Yard Library photo or paste an HTTPS image URL.'
      );
      return;
    }
    const computedSlug =
      isCreatingNewMaterial || !target.slug
        ? slugifyMaterialName(matName || 'custom-material')
        : target.slug;

    if (!computedSlug) {
      setMaterialError('Please enter a valid material name.');
      return;
    }

    setSavingMaterialSlug(computedSlug);
    try {
      const keyCharacteristics = parseMultilineList(matKeyCharacteristicsText);
      const commonApplications = parseMultilineList(matCommonApplicationsText);

      await firebase.saveMaterialAvailability({
        id: computedSlug,
        slug: computedSlug,
        name: matName,
        category: matCategory,
        filterCategory: matFilterCategory,
        shortTagline: matShortTagline,
        description: matDescription,
        keyCharacteristics:
          keyCharacteristics.length > 0
            ? keyCharacteristics
            : ['Sourced from the North Western Coconut Triangle in Kurunegala'],
        commonApplications:
          commonApplications.length > 0
            ? commonApplications
            : ['Commercial processing, agricultural, and wholesale B2B supply'],
        availabilityStatus: matAvailabilityStatus,
        supplyFormat: matSupplyFormat,
        moq: matMoq,
        leadTimeNote: matLeadTimeNote,
        image: matImage,
        imageAlt: matImageAlt || matName,
        highlightBadge: matHighlightBadge || 'Direct Plantation Supply',
        published: matPublished,
      });
      setSavedMaterialSlug(computedSlug);
      setEditingMaterial(null);
      setIsCreatingNewMaterial(false);
      window.setTimeout(() => {
        setSavedMaterialSlug((curr) => (curr === computedSlug ? '' : curr));
      }, 3000);
    } catch (err) {
      setMaterialError(
        formatAdminError(err, 'Unable to save material availability.')
      );
    } finally {
      setSavingMaterialSlug('');
    }
  };

  const confirmDeleteMaterial = async (slug: string) => {
    setSavingMaterialSlug(slug);
    try {
      await firebase.deleteMaterialAvailability(slug);
      setConfirmDeleteMaterialSlug('');
      if (editingMaterial?.slug === slug) {
        setEditingMaterial(null);
      }
    } catch (err) {
      setMaterialError(formatAdminError(err, 'Unable to delete material.'));
    } finally {
      setSavingMaterialSlug('');
    }
  };

  const syncAllMaterialsToFirestore = async () => {
    setSyncingAllMaterials(true);
    setMaterialError('');
    try {
      await firebase.publishAllMaterialsToFirestore(materials);
    } catch (err) {
      setMaterialError(formatAdminError(err, 'Unable to sync catalog materials.'));
    } finally {
      setSyncingAllMaterials(false);
    }
  };

  const isSlotCustomized = (slotId: string): boolean => {
    return Boolean(firebase.siteImages[slotId]);
  };

  const getSlotLiveImage = (slot: SiteImageSlotDefinition): string => {
    return firebase.getSectionSlotImage(slot.slotId, slot.defaultImage);
  };

  const getSlotLiveAlt = (slot: SiteImageSlotDefinition): string => {
    return firebase.getSectionSlotAlt(slot.slotId, slot.title);
  };

  const getSlotLiveText = (slot: SiteImageSlotDefinition): string => {
    return firebase.getSectionSlotText(slot.slotId, slot.defaultContentText || '');
  };

  const openImageSlotEditor = (slot: SiteImageSlotDefinition) => {
    setImageSlotError('');
    setEditingImageSlot(slot);
    setSlotImageBroken(false);
    const liveUrl = getSlotLiveImage(slot);
    setSlotImageUrl(liveUrl);
    setSlotImageAlt(getSlotLiveAlt(slot));
    setSlotContentText(getSlotLiveText(slot));
    setSlotImageTab(
      !liveUrl || liveUrl.startsWith('/assets/')
        ? 'library'
        : isR2HostedUrl(liveUrl, firebase.r2Status.publicBaseUrl)
          ? 'upload'
          : 'url'
    );
    setUploadedR2Message('');
    setUploadStage('idle');
    setUploadStageDetail('');
    if (!firebase.r2Status.configured) {
      void firebase.checkR2Status();
    }
  };

  const closeImageSlotEditor = () => {
    setEditingImageSlot(null);
    setImageSlotError('');
    setUploadedR2Message('');
    setUploadStage('idle');
    setUploadStageDetail('');
    setIsDraggingPhoto(false);
  };

  const updateSlotContentPart = (partIndex: number, nextValue: string) => {
    const slot = editingImageSlot;
    if (!slot) return;
    const labels = parseContentFieldMeta(slot);
    const existingParts = slotContentText.split('|');
    const total = Math.max(labels.length, existingParts.length);
    const nextParts = Array.from({ length: total }, (_, idx) =>
      idx === partIndex ? nextValue.replace(/\|/g, '/') : (existingParts[idx] ?? '').trim()
    );
    setSlotContentText(nextParts.join('|'));
  };

  const uploadSectionSlotFile = async (file: File) => {
    setUploadingPhoto(true);
    setImageSlotError('');
    setUploadedR2Message('');
    setUploadStage('optimizing');
    setUploadStageDetail(`Preparing ${file.name}...`);
    try {
      const uploaded = await firebase.uploadImageToR2(
        file,
        'site-sections',
        (stage, detail) => {
          setUploadStage(stage);
          if (detail) setUploadStageDetail(detail);
        }
      );
      setSlotImageUrl(uploaded.url);
      setSlotImageBroken(false);
      setUploadStage('done');
      setUploadedR2Message(
        'Photo uploaded to Cloudflare R2. Click "Save Section Photo & Copy" below to publish.'
      );
    } catch (err) {
      const msg = formatAdminError(err, 'Could not upload the selected image.');
      setUploadStage('error');
      setUploadStageDetail(msg);
      setImageSlotError(msg);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSectionSlotFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await uploadSectionSlotFile(file);
  };

  const saveImageSlot = async () => {
    const slot = editingImageSlot;
    if (!slot) return;

    setImageSlotError('');
    if (slotImageUrl.trim().startsWith('data:image/')) {
      setImageSlotError(
        'Inline base64 images are not allowed. Please pick a Yard Library image or paste an HTTPS image URL.'
      );
      return;
    }
    setSavingImageSlotId(slot.slotId);
    try {
      await firebase.saveSiteSectionImage({
        slotId: slot.slotId,
        page: slot.page,
        section: slot.section,
        title: slot.title,
        imageUrl: slotImageUrl,
        imageAlt: slotImageAlt || slot.title,
        contentText: slotContentText,
        allowEmptyImage: slot.allowEmptyImage,
      });
      setSavedImageSlotId(slot.slotId);
      setEditingImageSlot(null);
      window.setTimeout(() => {
        setSavedImageSlotId((curr) => (curr === slot.slotId ? '' : curr));
      }, 3000);
    } catch (err) {
      setImageSlotError(
        formatAdminError(err, 'Unable to save section photo.')
      );
    } finally {
      setSavingImageSlotId('');
    }
  };

  const resetImageSlot = async (slot: SiteImageSlotDefinition) => {
    setImageSlotError('');
    setSavingImageSlotId(slot.slotId);
    try {
      await firebase.resetSiteSectionImage(slot.slotId);
      if (editingImageSlot?.slotId === slot.slotId) {
        setEditingImageSlot(null);
      }
    } catch (err) {
      setImageSlotError(
        formatAdminError(err, 'Unable to reset section photo.')
      );
    } finally {
      setSavingImageSlotId('');
    }
  };

  const uploadSupplyUpdatePhotoFile = async (file: File) => {
    setUploadingPhoto(true);
    setUpdateError('');
    setUploadedR2Message('');
    setUploadStage('optimizing');
    setUploadStageDetail(`Preparing ${file.name}...`);
    try {
      const uploaded = await firebase.uploadImageToR2(
        file,
        'supply-updates',
        (stage, detail) => {
          setUploadStage(stage);
          if (detail) setUploadStageDetail(detail);
        }
      );
      setUpdImage(uploaded.url);
      setUploadStage('done');
      setUploadedR2Message('Batch photo uploaded to Cloudflare R2.');
    } catch (err) {
      const msg = formatAdminError(err, 'Could not upload the selected image.');
      setUploadStage('error');
      setUploadStageDetail(msg);
      setUpdateError(msg);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSupplyUpdatePhotoFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await uploadSupplyUpdatePhotoFile(file);
  };

  const createSupplyNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateError('');
    setUpdateSuccess('');

    setCreatingUpdate(true);
    try {
      await firebase.createSupplyUpdate({
        title: updTitle,
        category: updCategory,
        summary: updSummary,
        availabilityNote: updAvailabilityNote,
        image: updImage,
        imageAlt: updImageAlt || updTitle,
        published: updPublished,
      });
      setUpdTitle('');
      setUpdCategory('Raw Coconut Husks');
      setUpdSummary('');
      setUpdAvailabilityNote('');
      setUpdImage('');
      setUpdImageAlt('');
      setUpdPublished(true);
      setUploadedR2Message('');
      setUploadStage('idle');
      setUploadStageDetail('');
      setUpdateSuccess('Notice published to live catalog.');
      window.setTimeout(() => setUpdateSuccess(''), 4000);
    } catch (err) {
      setUpdateError(
        formatAdminError(err, 'Unable to publish supply notice.')
      );
    } finally {
      setCreatingUpdate(false);
    }
  };

  const renderUploadProcessTracker = () => {
    const steps: {
      key: 'optimizing' | 'uploading' | 'done';
      label: string;
    }[] = [
      { key: 'optimizing', label: '1. Optimize Photo' },
      { key: 'uploading', label: '2. Upload to R2' },
      { key: 'done', label: '3. Stored in R2' },
    ];

    const stageOrder: Record<'idle' | 'optimizing' | 'uploading' | 'done' | 'error', number> = {
      idle: -1,
      optimizing: 0,
      uploading: 1,
      done: 2,
      error: 1,
    };
    const activeIdx = stageOrder[uploadStage];

    return (
      <div className="rounded-xl border border-[#10281E]/15 bg-white p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#485E50]">
            Cloudflare R2 Upload Process
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
              uploadStage === 'done'
                ? 'bg-[#E5EFE8] text-[#1E8E5A]'
                : uploadStage === 'error'
                  ? 'bg-[#B33922]/10 text-[#B33922]'
                  : uploadStage === 'idle'
                    ? 'bg-[#EFE8DC] text-[#485E50]'
                    : 'bg-[#D49A45]/20 text-[#6E451D]'
            }`}
          >
            {uploadStage === 'idle'
              ? 'Ready'
              : uploadStage === 'optimizing'
                ? 'Step 1 of 3'
                : uploadStage === 'uploading'
                  ? 'Step 2 of 3'
                  : uploadStage === 'done'
                    ? 'Complete'
                    : 'Failed'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {steps.map((step, idx) => {
            const isComplete =
              uploadStage === 'done' || (activeIdx > idx && uploadStage !== 'error');
            const isCurrent =
              uploadStage !== 'done' && uploadStage !== 'error' && activeIdx === idx;
            const isFailed = uploadStage === 'error' && idx === 1;

            return (
              <div
                key={step.key}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-semibold border transition-colors ${
                  isComplete
                    ? 'bg-[#E5EFE8] border-[#1E8E5A]/30 text-[#10281E]'
                    : isCurrent
                      ? 'bg-[#D49A45]/15 border-[#D49A45]/45 text-[#6E451D]'
                      : isFailed
                        ? 'bg-[#B33922]/10 border-[#B33922]/30 text-[#B33922]'
                        : 'bg-[#F9F6F0] border-[#10281E]/10 text-[#485E50]'
                }`}
              >
                <MatIcon
                  className={`!w-3.5 !h-3.5 !text-[14px] shrink-0 ${
                    isCurrent ? 'animate-spin' : ''
                  }`}
                >
                  {isComplete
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

        <p
          className={`text-[11px] leading-snug ${
            uploadStage === 'error'
              ? 'text-[#B33922] font-medium'
              : uploadStage === 'done'
                ? 'text-[#1E8E5A] font-medium'
                : 'text-[#485E50]'
          }`}
        >
          {uploadStageDetail ||
            'Select or drop a JPG, PNG, or WebP photo above to compress to WebP and store directly in Cloudflare R2.'}
        </p>
      </div>
    );
  };

  const toggleUpdatePublished = async (notice: SupplyUpdateRecord) => {
    await firebase.updateSupplyUpdate(notice.id, { published: !notice.published });
  };

  const deleteSupplyNotice = async (noticeId: string) => {
    await firebase.deleteSupplyUpdate(noticeId);
  };

  const getStatusLabel = (status: InquiryStatus): string => {
    return INQUIRY_STATUS_OPTIONS.find((o) => o.value === status)?.label || status;
  };

  const getStatusBadgeClass = (status: InquiryStatus): string => {
    return (
      INQUIRY_STATUS_OPTIONS.find((o) => o.value === status)?.badgeClass ||
      'bg-[#EFE8DC] text-[#10281E] border-[#10281E]/15'
    );
  };

  const getStatusDotClass = (status: InquiryStatus): string => {
    return INQUIRY_STATUS_OPTIONS.find((o) => o.value === status)?.dotClass || 'bg-[#10281E]';
  };

  const getStockLabel = (status: MaterialStockStatus): string => {
    return MATERIAL_STOCK_OPTIONS.find((o) => o.value === status)?.label || status;
  };

  const getStockBadgeClass = (status: MaterialStockStatus): string => {
    return (
      MATERIAL_STOCK_OPTIONS.find((o) => o.value === status)?.badgeClass ||
      'bg-[#E5EFE8] text-[#10281E] border-[#10281E]/20'
    );
  };

  const formatDate = (iso?: string, showTime = false): string => {
    if (!iso) return 'Just now';
    try {
      const date = new Date(iso);
      if (showTime) {
        return date.toLocaleString('en-LK', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      return date.toLocaleDateString('en-LK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const buildBuyerWhatsAppReply = (item: AdminInquiryRecord): string => {
    const digits = (item.phoneWhatsApp || '').replace(/[^0-9]/g, '');
    const targetPhone = digits.length >= 9 ? digits : BUSINESS_INFO.phones[0].whatsapp;
    const msg = [
      `Hello ${item.fullName},`,
      '',
      `Thank you for your quotation inquiry [${item.referenceCode}] with ${BUSINESS_INFO.companyName} regarding: ${item.productsInterested.join(', ')}.`,
      '',
      'We have reviewed your specifications in our Dambadeniya, Kurunegala yard and would like to share our current availability and pricing details.',
    ].join('\n');
    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`;
  };

  const buildBuyerEmailReply = (item: AdminInquiryRecord): string => {
    const subject = `[${item.referenceCode}] Quotation Response - ${BUSINESS_INFO.companyName}`;
    const body = [
      `Dear ${item.fullName},`,
      '',
      `Thank you for contacting ${BUSINESS_INFO.companyName} regarding ${item.productsInterested.join(', ')}.`,
      `Reference Code: ${item.referenceCode}`,
      `Requested Quantity: ${item.requiredQuantity || 'To be confirmed'}`,
      `Delivery / Collection: ${item.deliveryDestination || 'To be confirmed'}`,
      '',
      'Please find our supply quotation and dispatch lead-time details below:',
      '',
      '',
      'Best regards,',
      BUSINESS_INFO.companyName,
      BUSINESS_INFO.fullAddress,
      `${BUSINESS_INFO.phones[0].display} / ${BUSINESS_INFO.phones[1].display}`,
    ].join('\n');
    return `mailto:${item.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <main className="min-h-screen bg-[#F4EFE6] text-[#1C2A21] pb-20">
      {/* DEDICATED ADMIN TOP BAR */}
      <header className="sticky top-0 z-40 bg-[#0D2118] text-[#F9F6F0] border-b border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#10281E] border border-[#D49A45]/40 flex items-center justify-center overflow-hidden">
              <img
                src="/assets/logo/sanduwara-emblem.svg"
                alt="Sanduwara Lanka Emblem"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold text-base sm:text-lg text-white">
                  Sanduwara Lanka
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#D49A45] text-[#0D2118] text-[10px] font-bold uppercase tracking-wider">
                  Admin Console
                </span>
              </div>
              <p className="text-[11px] text-[#EFE8DC]/70 hidden sm:block">
                Operations, Quotation Inquiries &amp; Yard Availability · Dambadeniya,
                Kurunegala
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#EFE8DC] border border-white/15 transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px] text-[#D49A45]">
                storefront
              </MatIcon>
              <span>View Live Website</span>
            </Link>

            {firebase.user && (
              <button
                type="button"
                onClick={() => firebase.signOutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E3B24]/25 hover:bg-[#9E3B24]/40 text-xs font-semibold text-[#F9F6F0] border border-[#9E3B24]/40 transition-colors"
              >
                <MatIcon className="!w-4 !h-4 !text-[16px]">logout</MatIcon>
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {!firebase.authReady ? (
          <div className="rounded-3xl bg-white border border-[#10281E]/10 p-12 text-center text-sm text-[#485E50] warm-card-shadow">
            Verifying administrator credentials...
          </div>
        ) : !firebase.user ? (
          /* ADMIN SIGN-IN GATE */
          <div className="max-w-lg mx-auto my-12 rounded-3xl bg-white border border-[#10281E]/12 p-8 sm:p-10 text-center space-y-6 warm-card-shadow">
            <div className="w-14 h-14 rounded-2xl bg-[#10281E] text-[#D49A45] flex items-center justify-center mx-auto shadow-sm">
              <MatIcon className="!w-7 !h-7 !text-[28px]">admin_panel_settings</MatIcon>
            </div>
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                Authorized Access Only
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-semibold text-[#10281E]">
                Operations &amp; Trade Desk Sign-In
              </h1>
              <p className="text-sm text-[#485E50] leading-relaxed">
                Sign in with your authorized administrator Google account to manage buyer
                quotation requests, update live material stock status, and publish yard
                dispatch notices.
              </p>
            </div>

            {signInError && (
              <div className="rounded-xl bg-[#9E3B24]/10 border border-[#9E3B24]/25 px-4 py-3 text-xs text-[#9E3B24] font-medium text-left">
                {signInError}
              </div>
            )}

            <button
              type="button"
              onClick={handleAdminSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-sm font-semibold transition-all shadow-sm"
            >
              <MatIcon className="!w-5 !h-5 !text-[20px] text-[#D49A45]">login</MatIcon>
              <span>Sign In with Google Administrator Account</span>
            </button>

            <div className="pt-4 border-t border-[#10281E]/10 text-xs text-[#485E50]">
              Looking to submit a buyer quotation request?{' '}
              <Link to="/contact" className="font-semibold text-[#10281E] underline">
                Go to Quotation Form
              </Link>
            </div>
          </div>
        ) : !firebase.isAdmin ? (
          /* UNAUTHORIZED ACCOUNT NOTICE */
          <div className="max-w-lg mx-auto my-12 rounded-3xl bg-white border border-[#9E3B24]/25 p-8 sm:p-10 text-center space-y-5 warm-card-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#9E3B24]/12 text-[#9E3B24] flex items-center justify-center mx-auto">
              <MatIcon className="!w-6 !h-6 !text-[24px]">gpp_bad</MatIcon>
            </div>
            <h1 className="text-2xl font-display font-semibold text-[#10281E]">
              Administrator Permission Required
            </h1>
            <p className="text-sm text-[#485E50] leading-relaxed">
              You are currently signed in as{' '}
              <strong className="text-[#10281E]">{firebase.user.email}</strong>, which
              does not have administrator privileges for the Sanduwara Lanka operations
              console.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/inquiries"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10281E] text-[#F9F6F0] text-xs font-semibold"
              >
                <span>View My Buyer Inquiries</span>
              </Link>
              <button
                type="button"
                onClick={() => firebase.signOutUser()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#10281E]/20 text-[#10281E] text-xs font-semibold hover:bg-[#10281E]/5"
              >
                <span>Switch Google Account</span>
              </button>
            </div>
          </div>
        ) : (
          /* FULL ADMIN DASHBOARD WORKSPACE */
          <div className="space-y-8">
            {/* KPI SUMMARY STRIP */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-2xl bg-white border border-[#10281E]/10 p-5 warm-card-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50]">
                    Total Inquiries
                  </span>
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#10281E]">
                    inbox
                  </MatIcon>
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#10281E]">
                  {metrics.totalInquiries}
                </p>
                <p className="mt-1 text-[11px] text-[#485E50]">
                  All logged quotation requests
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#D49A45]/40 p-5 warm-card-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8C5828]">
                    New / Action Needed
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D49A45] animate-pulse" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#8C5828]">
                  {metrics.newInquiries}
                </p>
                <p className="mt-1 text-[11px] text-[#485E50]">
                  Awaiting initial review
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#10281E]/10 p-5 warm-card-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#485E50]">
                    Under Review
                  </span>
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#10281E]">
                    pending_actions
                  </MatIcon>
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#10281E]">
                  {metrics.reviewedInquiries}
                </p>
                <p className="mt-1 text-[11px] text-[#485E50]">
                  Stock &amp; pricing check
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#10281E]/10 p-5 warm-card-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1E8E5A]">
                    Quotations Sent
                  </span>
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#1E8E5A]">
                    task_alt
                  </MatIcon>
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#10281E]">
                  {metrics.quotedInquiries}
                </p>
                <p className="mt-1 text-[11px] text-[#485E50]">
                  Active trade offers sent
                </p>
              </div>

              <div className="col-span-2 lg:col-span-1 rounded-2xl bg-[#10281E] text-[#F9F6F0] p-5 warm-card-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D49A45]">
                    Yard Status
                  </span>
                  <MatIcon className="!w-5 !h-5 !text-[20px] text-[#D49A45]">
                    inventory_2
                  </MatIcon>
                </div>
                <p className="mt-2 text-2xl font-display font-bold text-white">
                  {metrics.inStockMaterials} / {materials.length} Ready
                </p>
                <p className="mt-1 text-[11px] text-[#EFE8DC]/75">
                  {metrics.activeUpdates} live dispatch notices
                </p>
              </div>
            </div>

            {/* WORKSPACE NAVIGATION TABS */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#10281E]/12 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('inquiries')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeSection === 'inquiries'
                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                      : 'bg-white text-[#1C2A21] border border-[#10281E]/12 hover:bg-[#10281E]/5'
                  }`}
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">request_quote</MatIcon>
                  <span>Quotation Inquiries</span>
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-white/15">
                    {inquiries.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('availability')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeSection === 'availability'
                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                      : 'bg-white text-[#1C2A21] border border-[#10281E]/12 hover:bg-[#10281E]/5'
                  }`}
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">inventory</MatIcon>
                  <span>Materials &amp; Catalog</span>
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-black/10">
                    {materials.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('images')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeSection === 'images'
                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                      : 'bg-white text-[#1C2A21] border border-[#10281E]/12 hover:bg-[#10281E]/5'
                  }`}
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">photo_library</MatIcon>
                  <span>Site Photos &amp; Images</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('updates')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeSection === 'updates'
                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                      : 'bg-white text-[#1C2A21] border border-[#10281E]/12 hover:bg-[#10281E]/5'
                  }`}
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">campaign</MatIcon>
                  <span>Dispatch Notices</span>
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-black/10">
                    {updates.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('videos')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    activeSection === 'videos'
                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-sm'
                      : 'bg-white text-[#1C2A21] border border-[#10281E]/12 hover:bg-[#10281E]/5'
                  }`}
                >
                  <MatIcon className="!w-4 !h-4 !text-[17px]">ondemand_video</MatIcon>
                  <span>Videos (Drive)</span>
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[11px] bg-black/10">
                    {videos.length}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#485E50]">
                <button
                  type="button"
                  onClick={refreshR2Connection}
                  disabled={checkingR2Status}
                  title="Verify Cloudflare R2 image storage connection"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ${
                    firebase.r2Status.configured
                      ? 'bg-[#E5EFE8] text-[#10281E] border-[#1E8E5A]/30 hover:bg-[#D8E9DD]'
                      : 'bg-[#D49A45]/15 text-[#8C5828] border-[#D49A45]/40 hover:bg-[#D49A45]/25'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      firebase.r2Status.configured ? 'bg-[#1E8E5A]' : 'bg-[#D49A45]'
                    }`}
                  />
                  <span>
                    {checkingR2Status
                      ? 'Checking R2...'
                      : firebase.r2Status.configured
                        ? `R2 Connected (${firebase.r2Status.bucketName || 'bucket'}${
                            firebase.r2Status.publicBaseUrlConfigured ? ' · Public URL' : ''
                          })`
                        : 'R2 Not Connected · Refresh'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handlePurgeBase64}
                  disabled={purgingBase64}
                  title="Scan Firestore and delete any legacy base64 images"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#10281E]/15 bg-white hover:bg-[#F9F6F0] disabled:opacity-50 text-[11px] font-semibold text-[#10281E] transition-colors"
                >
                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px] text-[#8C5828]">
                    cleaning_services
                  </MatIcon>
                  <span>
                    {purgingBase64 ? 'Purging Base64...' : 'Purge Base64 Images'}
                  </span>
                </button>
                <span>
                  Signed in as{' '}
                  <strong className="text-[#10281E]">{firebase.user.email}</strong>
                </span>
              </div>
            </div>

            {firebase.base64PurgeSummary && (
              <div
                className={`rounded-2xl border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
                  firebase.base64PurgeSummary.error ||
                  firebase.base64PurgeSummary.remainingCount > 0
                    ? 'bg-[#9E3B24]/10 border-[#9E3B24]/25 text-[#9E3B24]'
                    : 'bg-[#E5EFE8] border-[#1E8E5A]/30 text-[#10281E]'
                }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  <MatIcon className="!w-4 !h-4 !text-[17px] shrink-0">
                    {firebase.base64PurgeSummary.error ||
                    firebase.base64PurgeSummary.remainingCount > 0
                      ? 'warning'
                      : 'verified'}
                  </MatIcon>
                  <span>
                    {firebase.base64PurgeSummary.error
                      ? `Firestore base64 cleanup error: ${firebase.base64PurgeSummary.error}`
                      : firebase.base64PurgeSummary.deletedCount > 0 ||
                          firebase.base64PurgeSummary.cleanedCount > 0
                        ? `Removed ${firebase.base64PurgeSummary.deletedCount} legacy base64 documents and cleaned ${firebase.base64PurgeSummary.cleanedCount} records from Firestore. Zero base64 images remain.`
                        : 'Verified: 0 base64 images exist in Firestore.'}
                  </span>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECTION 1: QUOTATION INQUIRIES WORKSPACE */}
            {/* ============================================================== */}
            {activeSection === 'inquiries' && (
              <div className="space-y-6">
                {/* Filter, Search & Export Toolbar */}
                <div className="rounded-2xl bg-white border border-[#10281E]/10 p-4 sm:p-5 warm-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {STATUS_FILTER_PILLS.map((pill) => (
                      <button
                        key={pill.value}
                        type="button"
                        onClick={() => setStatusFilter(pill.value)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          statusFilter === pill.value
                            ? 'bg-[#10281E] text-[#F9F6F0]'
                            : 'bg-[#F4EFE6] text-[#485E50] hover:text-[#10281E]'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Search input */}
                    <div className="relative flex-1 sm:w-64">
                      <MatIcon className="!w-4 !h-4 !text-[16px] text-[#485E50] absolute left-3 top-1/2 -translate-y-1/2">
                        search
                      </MatIcon>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search ref, buyer, country..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                    </div>

                    {/* Material filter */}
                    <select
                      aria-label="Filter by requested material"
                      value={materialFilter}
                      onChange={(e) => setMaterialFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs font-medium text-[#10281E] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                    >
                      <option value="all">All Materials</option>
                      {materialFilterNames.map((matNameOpt, idx) => (
                        <option key={`${matNameOpt}-${idx}`} value={matNameOpt}>
                          {matNameOpt}
                        </option>
                      ))}
                    </select>

                    {/* Export CSV button */}
                    <button
                      type="button"
                      onClick={exportCsv}
                      disabled={filteredInquiries.length === 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFE8DC] hover:bg-[#10281E] text-[#10281E] hover:text-[#F9F6F0] disabled:opacity-50 text-xs font-semibold transition-colors"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">download</MatIcon>
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={refreshAll}
                      className="inline-flex items-center justify-center p-2 rounded-xl border border-[#10281E]/15 text-[#10281E] hover:bg-[#10281E]/5 transition-colors"
                      title="Refresh inquiries"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[17px]">refresh</MatIcon>
                    </button>
                  </div>
                </div>

                {/* Master-Detail Split Grid */}
                {loadingData ? (
                  <div className="rounded-3xl bg-white border border-[#10281E]/10 p-12 text-center text-sm text-[#485E50]">
                    Loading buyer quotation inquiries...
                  </div>
                ) : filteredInquiries.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-[#10281E]/10 p-12 text-center space-y-3 warm-card-shadow">
                    <MatIcon className="!w-8 !h-8 !text-[32px] text-[#8C5828] mx-auto">
                      inbox
                    </MatIcon>
                    <h2 className="text-lg font-display font-semibold text-[#10281E]">
                      No Matching Quotation Inquiries
                    </h2>
                    <p className="text-xs sm:text-sm text-[#485E50] max-w-md mx-auto">
                      Try clearing your search or status filter, or submit a test
                      quotation inquiry from the Contact page.
                    </p>
                    {(statusFilter !== 'all' ||
                      searchQuery !== '' ||
                      materialFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10281E] text-[#F9F6F0] text-xs font-semibold"
                      >
                        <span>Reset All Filters</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left List Column */}
                    <div className="lg:col-span-5 space-y-3 max-h-[750px] overflow-y-auto pr-1">
                      {filteredInquiries.map((item, idx) => (
                        <button
                          key={item.id || item.referenceCode || `inquiry-${idx}`}
                          type="button"
                          onClick={() => {
                            setSelectedInquiryId(item.id);
                            setConfirmDeleteId('');
                          }}
                          className={`w-full text-left rounded-2xl p-4 border transition-all ${
                            selectedInquiry?.id === item.id
                              ? 'bg-[#10281E] text-[#F9F6F0] border-[#10281E] shadow-md'
                              : 'bg-white text-[#1C2A21] border-[#10281E]/10 hover:border-[#10281E]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-md font-mono text-xs font-bold ${
                                selectedInquiry?.id === item.id
                                  ? 'bg-white/15 text-[#D49A45]'
                                  : 'bg-[#EFE8DC] text-[#10281E]'
                              }`}
                            >
                              {item.referenceCode}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                                item.status
                              )}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${getStatusDotClass(
                                  item.status
                                )}`}
                              />
                              {getStatusLabel(item.status)}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-baseline justify-between gap-2">
                            <h3
                              className={`text-sm font-semibold truncate ${
                                selectedInquiry?.id === item.id
                                  ? 'text-white'
                                  : 'text-[#10281E]'
                              }`}
                            >
                              {item.fullName}
                              {item.companyName && (
                                <span className="font-normal opacity-80">
                                  {' '}
                                  · {item.companyName}
                                </span>
                              )}
                            </h3>
                            <span
                              className={`text-[11px] shrink-0 ${
                                selectedInquiry?.id === item.id
                                  ? 'text-[#EFE8DC]/70'
                                  : 'text-[#485E50]'
                              }`}
                            >
                              {formatDate(item.createdAtIso)}
                            </span>
                          </div>

                          <p
                            className={`mt-1 text-xs truncate ${
                              selectedInquiry?.id === item.id
                                ? 'text-[#EFE8DC]/85'
                                : 'text-[#8C5828] font-medium'
                            }`}
                          >
                            {item.productsInterested.join(', ')}
                          </p>
                        </button>
                      ))}
                    </div>

                    {/* Right Detail Inspector Panel */}
                    <div className="lg:col-span-7">
                      {selectedInquiry && (
                        <div className="rounded-3xl bg-white border border-[#10281E]/12 p-6 sm:p-8 warm-card-shadow space-y-6">
                          {/* Top Header & Status Pipeline */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#10281E]/10 pb-5">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <span className="px-3 py-1 rounded-lg bg-[#EFE8DC] text-[#10281E] font-mono text-xs font-bold">
                                  {selectedInquiry.referenceCode}
                                </span>
                                <span className="text-xs text-[#485E50]">
                                  Submitted {formatDate(selectedInquiry.createdAtIso, true)}
                                </span>
                              </div>
                              <h2 className="text-2xl font-display font-semibold text-[#10281E] pt-1">
                                {selectedInquiry.fullName}
                              </h2>
                              <p className="text-xs sm:text-sm text-[#485E50]">
                                {selectedInquiry.companyName ||
                                  'Independent Trade Buyer'}{' '}
                                · {selectedInquiry.countryRegion}
                              </p>
                            </div>

                            {/* Status Pipeline Buttons */}
                            <div className="flex flex-col items-start sm:items-end gap-1.5">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#485E50]">
                                Workflow Stage
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {INQUIRY_STATUS_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    disabled={updatingInquiryId === selectedInquiry.id}
                                    onClick={() =>
                                      setInquiryStatus(selectedInquiry.id, opt.value)
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                      selectedInquiry.status === opt.value
                                        ? 'bg-[#10281E] text-[#F9F6F0] border-[#10281E] shadow-sm'
                                        : 'bg-[#F9F6F0] text-[#485E50] border-[#10281E]/12 hover:text-[#10281E]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Contact & Order Details Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                            <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                              <span className="text-xs text-[#485E50] font-medium block">
                                Buyer Email
                              </span>
                              <a
                                href={`mailto:${selectedInquiry.email}`}
                                className="font-semibold text-[#10281E] hover:underline break-all"
                              >
                                {selectedInquiry.email}
                              </a>
                            </div>

                            <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                              <span className="text-xs text-[#485E50] font-medium block">
                                Phone / WhatsApp
                              </span>
                              <a
                                href={`tel:${selectedInquiry.phoneWhatsApp}`}
                                className="font-semibold text-[#10281E] hover:underline"
                              >
                                {selectedInquiry.phoneWhatsApp}
                              </a>
                            </div>

                            <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                              <span className="text-xs text-[#485E50] font-medium block">
                                Estimated Volume / Frequency
                              </span>
                              <p className="font-semibold text-[#10281E]">
                                {selectedInquiry.requiredQuantity ||
                                  'To be discussed on quotation'}
                              </p>
                            </div>

                            <div className="rounded-2xl bg-[#F9F6F0] p-4 border border-[#10281E]/8 space-y-1">
                              <span className="text-xs text-[#485E50] font-medium block">
                                Delivery / Yard Collection
                              </span>
                              <p className="font-semibold text-[#10281E]">
                                {selectedInquiry.deliveryDestination ||
                                  'To be coordinated'}
                              </p>
                            </div>
                          </div>

                          {/* Requested Materials Pills */}
                          <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C5828] block">
                              Materials Requested
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {selectedInquiry.productsInterested.map((mat, idx) => (
                                <span
                                  key={`${mat}-${idx}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E5EFE8] text-[#10281E] text-xs font-semibold border border-[#10281E]/15"
                                >
                                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px] text-[#1E8E5A]">
                                    check_circle
                                  </MatIcon>
                                  <span>{mat}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Specifications / Buyer Message */}
                          <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C5828] block">
                              Grade, Moisture &amp; Packing Specifications
                            </span>
                            <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/10 p-5 text-sm text-[#1C2A21] leading-relaxed whitespace-pre-line">
                              {selectedInquiry.messageSpecifications}
                            </div>
                          </div>

                          {/* Direct Reply & Record Management Actions */}
                          <div className="pt-4 border-t border-[#10281E]/10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <a
                                href={buildBuyerWhatsAppReply(selectedInquiry)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E8E5A] hover:bg-[#18774B] text-white text-xs font-semibold transition-colors shadow-sm"
                              >
                                <MatIcon className="!w-4 !h-4 !text-[16px]">chat</MatIcon>
                                <span>Reply via WhatsApp</span>
                              </a>

                              <a
                                href={buildBuyerEmailReply(selectedInquiry)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs font-semibold transition-colors"
                              >
                                <MatIcon className="!w-4 !h-4 !text-[16px]">mail</MatIcon>
                                <span>Send Email Quote</span>
                              </a>

                              <a
                                href={`tel:${selectedInquiry.phoneWhatsApp}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#10281E]/20 text-[#10281E] text-xs font-semibold hover:bg-[#10281E]/5 transition-colors"
                              >
                                <MatIcon className="!w-4 !h-4 !text-[16px]">call</MatIcon>
                                <span>Call Buyer</span>
                              </a>
                            </div>

                            {/* Delete Inquiry Confirmation */}
                            <div>
                              {confirmDeleteId === selectedInquiry.id ? (
                                <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl">
                                  <span className="text-xs font-semibold text-red-800">
                                    Delete record?
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      confirmDeleteInquiry(selectedInquiry.id)
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId('')}
                                    className="px-2 py-1 text-xs text-[#485E50] hover:text-[#10281E]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(selectedInquiry.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#9E3B24] hover:bg-[#9E3B24]/10 transition-colors"
                                >
                                  <MatIcon className="!w-4 !h-4 !text-[16px]">
                                    delete_outline
                                  </MatIcon>
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* SECTION 2: MATERIALS, PHOTOS & CATALOG MANAGEMENT */}
            {/* ============================================================== */}
            {activeSection === 'availability' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-[#10281E]/10 p-5 sm:p-6 warm-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-display font-semibold text-[#10281E]">
                      Manage Products, Photos, Descriptions &amp; Stock Status
                    </h2>
                    <p className="text-xs sm:text-sm text-[#485E50]">
                      Edit product photos, titles, descriptions, characteristics,
                      packing/MOQ, or add brand-new supply materials to the live website.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={startNewMaterial}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D49A45] hover:bg-[#DFAA5B] text-[#0D2118] text-xs font-semibold transition-colors shadow-sm"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">add_circle</MatIcon>
                      <span>Add New Material</span>
                    </button>

                    <button
                      type="button"
                      onClick={syncAllMaterialsToFirestore}
                      disabled={syncingAllMaterials}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs font-semibold transition-colors"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[16px]">cloud_upload</MatIcon>
                      <span>
                        {syncingAllMaterials
                          ? 'Syncing Catalog...'
                          : 'Sync All to Live Site'}
                      </span>
                    </button>
                  </div>
                </div>

                {materialError && !editingMaterial && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-800 flex items-center gap-2.5">
                    <MatIcon className="!w-4 !h-4 !text-[18px] shrink-0">error_outline</MatIcon>
                    <span>{materialError}</span>
                  </div>
                )}

                {/* MATERIAL FULL EDITOR MODAL */}
                {editingMaterial && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="material-editor-title"
                    onClick={closeMaterialEditor}
                    className="fixed inset-0 z-50 bg-[#0D2118]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="w-full max-w-5xl rounded-3xl bg-white border border-[#10281E]/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
                    >
                      {/* Sticky Modal Header */}
                      <div className="px-6 py-4 sm:px-8 sm:py-5 bg-[#F9F6F0] border-b border-[#10281E]/10 flex items-center justify-between gap-4 shrink-0">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8C5828]">
                            {isCreatingNewMaterial
                              ? 'Create New Catalog Material'
                              : 'Edit Catalog Material & Photo'}
                          </span>
                          <h3
                            id="material-editor-title"
                            className="text-lg sm:text-2xl font-display font-semibold text-[#10281E] mt-0.5"
                          >
                            {isCreatingNewMaterial
                              ? 'New Coconut Supply Item'
                              : editingMaterial.name}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={closeMaterialEditor}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#10281E]/15 text-xs font-semibold text-[#485E50] hover:text-[#10281E] transition-colors"
                        >
                          <MatIcon className="!w-4 !h-4 !text-[16px]">close</MatIcon>
                          <span>Close</span>
                        </button>
                      </div>

                      {/* Scrollable Modal Body */}
                      <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
                        {materialError && (
                          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2.5">
                            <MatIcon className="!w-4 !h-4 !text-[18px] shrink-0 mt-0.5">
                              error_outline
                            </MatIcon>
                            <span>{materialError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                          {/* Left Column: Photo Preview & Easy 3-Tab Source Picker */}
                          <div className="lg:col-span-5 space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold uppercase tracking-wider text-[#10281E]">
                                Material Photograph
                              </span>
                              <span className="text-[11px] text-[#485E50]">
                                Shown on Products Page
                              </span>
                            </div>

                            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#10281E] border border-[#10281E]/15 flex items-center justify-center">
                              {matImage && !matImageBroken ? (
                                <img
                                  src={matImage}
                                  alt={matImageAlt || matName}
                                  onError={() => setMatImageBroken(true)}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center p-6 text-[#EFE8DC]/80 space-y-1.5">
                                  <MatIcon className="!w-8 !h-8 !text-[28px] text-[#D49A45] mx-auto">
                                    broken_image
                                  </MatIcon>
                                  <p className="text-xs">Preview unavailable for current URL</p>
                                </div>
                              )}
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2118]/75 via-transparent to-transparent" />
                              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#10281E]/90 text-[#F9F6F0] text-[11px] font-semibold border border-[#D49A45]/40">
                                {matHighlightBadge || 'Direct Plantation Supply'}
                              </span>
                            </div>

                            {/* 3-Tab Source Switcher */}
                            <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/12 p-4 space-y-3.5">
                              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFE8DC]">
                                <button
                                  type="button"
                                  onClick={() => setMatImageTab('library')}
                                  className={`px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    matImageTab === 'library'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  Yard Library
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMatImageTab('url')}
                                  className={`px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    matImageTab === 'url'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  Paste URL
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMatImageTab('upload')}
                                  className={`inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    matImageTab === 'upload'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                                    cloud_upload
                                  </MatIcon>
                                  <span>Upload File</span>
                                </button>
                              </div>

                              {matImageTab === 'library' && (
                                <div className="grid grid-cols-2 gap-2">
                                  {SITE_ASSET_IMAGE_PRESETS.map((preset) => {
                                    const selected = matImage === preset.url;
                                    return (
                                      <button
                                        key={preset.url}
                                        type="button"
                                        onClick={() => {
                                          setMatImage(preset.url);
                                          setMatImageBroken(false);
                                        }}
                                        className={`group text-left rounded-xl overflow-hidden border-2 bg-white transition-all ${
                                          selected
                                            ? 'border-[#D49A45] ring-2 ring-[#10281E]'
                                            : 'border-transparent hover:border-[#10281E]/30'
                                        }`}
                                      >
                                        <div className="relative aspect-[16/10] bg-[#10281E]">
                                          <img
                                            src={preset.url}
                                            alt={preset.label}
                                            className="w-full h-full object-cover"
                                          />
                                          {selected && (
                                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#1E8E5A] text-white flex items-center justify-center shadow">
                                              <MatIcon className="!w-3.5 !h-3.5 !text-[13px]">
                                                check
                                              </MatIcon>
                                            </span>
                                          )}
                                        </div>
                                        <span className="block px-2 py-1.5 text-[11px] font-medium text-[#1C2A21] truncate">
                                          {preset.label}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {matImageTab === 'url' && (
                                <div className="space-y-2">
                                  <label className="block text-xs font-semibold text-[#10281E]">
                                    Direct Image URL (HTTPS)
                                  </label>
                                  <input
                                    type="url"
                                    value={matImage}
                                    onChange={(e) => {
                                      setMatImage(e.target.value);
                                      setMatImageBroken(false);
                                    }}
                                    placeholder="https://example.com/coconut-photo.jpg"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                  />
                                  <p className="text-[11px] text-[#485E50]">
                                    Paste any public <code className="font-mono">https://</code> image link or built-in <code className="font-mono">/assets/images/...</code> path.
                                  </p>
                                </div>
                              )}

                              {matImageTab === 'upload' && (
                                <div className="space-y-2.5">
                                  {firebase.r2Status.checked && !firebase.r2Status.configured && (
                                    <div className="rounded-xl bg-[#D49A45]/15 border border-[#D49A45]/40 p-2.5 text-[11px] text-[#6E451D] flex items-center justify-between gap-2">
                                      <span className="leading-snug">
                                        {firebase.r2Status.statusReason === 'static-host'
                                          ? 'Status check could not reach /api/r2/status on this host. You can still test uploading below or retry.'
                                          : 'R2 status check reported unconfigured env vars on this host. Retry check or attempt an upload below.'}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={refreshR2Connection}
                                        disabled={checkingR2Status}
                                        className="shrink-0 px-2.5 py-1 rounded-lg bg-white/85 hover:bg-white border border-[#8C5828]/25 text-[11px] font-semibold text-[#10281E]"
                                      >
                                        {checkingR2Status ? 'Checking...' : 'Retry Check'}
                                      </button>
                                    </div>
                                  )}

                                  <label
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      setIsDraggingPhoto(true);
                                    }}
                                    onDragLeave={() => setIsDraggingPhoto(false)}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      setIsDraggingPhoto(false);
                                      const file = e.dataTransfer.files?.[0];
                                      if (file) void uploadMaterialPhotoFile(file);
                                    }}
                                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                                      isDraggingPhoto
                                        ? 'border-[#10281E] bg-[#E5EFE8]/60'
                                        : 'border-[#10281E]/25 bg-white hover:border-[#10281E]/50'
                                    }`}
                                  >
                                    <MatIcon className="!w-7 !h-7 !text-[26px] text-[#8C5828] mb-1.5">
                                      cloud_upload
                                    </MatIcon>
                                    <span className="text-xs font-semibold text-[#10281E]">
                                      {uploadingPhoto
                                        ? uploadStage === 'optimizing'
                                          ? 'Step 1/2: Optimizing image...'
                                          : 'Step 2/2: Uploading to Cloudflare R2...'
                                        : 'Drag a photo here or click to browse'}
                                    </span>
                                    <span className="text-[11px] text-[#485E50] mt-0.5">
                                      JPG, PNG, or WebP · Uploaded to R2 ({firebase.r2Status.bucketName || 'sanduwaralanka'})
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      onChange={onMaterialPhotoFileSelected}
                                      disabled={uploadingPhoto}
                                      className="sr-only"
                                    />
                                  </label>

                                  {renderUploadProcessTracker()}

                                  {uploadedR2Message && (
                                    <div className="rounded-xl bg-[#E5EFE8] border border-[#1E8E5A]/30 px-3 py-2 text-[11px] font-medium text-[#10281E] flex items-center gap-2">
                                      <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A] shrink-0">
                                        check_circle
                                      </MatIcon>
                                      <span>{uploadedR2Message}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#485E50] mb-1">
                                  Top Photo Badge
                                </label>
                                <input
                                  type="text"
                                  value={matHighlightBadge}
                                  onChange={(e) => setMatHighlightBadge(e.target.value)}
                                  placeholder="e.g. Sun-Dried & Graded"
                                  className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#485E50] mb-1">
                                  Image Alt Description
                                </label>
                                <input
                                  type="text"
                                  value={matImageAlt}
                                  onChange={(e) => setMatImageAlt(e.target.value)}
                                  placeholder="Accessible photo description"
                                  className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Right Column: Product Copy, Characteristics & Stock Details */}
                          <div className="lg:col-span-7 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Material Name *
                                </label>
                                <input
                                  type="text"
                                  value={matName}
                                  onChange={(e) => setMatName(e.target.value)}
                                  placeholder="e.g. Raw Coconut Husks"
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm font-semibold text-[#10281E]"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Subtitle / Category Label *
                                </label>
                                <input
                                  type="text"
                                  value={matCategory}
                                  onChange={(e) => setMatCategory(e.target.value)}
                                  placeholder="e.g. Raw Coconut Material"
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Catalog Filter Tab *
                                </label>
                                <select
                                  value={matFilterCategory}
                                  onChange={(e) =>
                                    setMatFilterCategory(
                                      e.target.value as Exclude<MaterialFilterCategory, 'All'>
                                    )
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm font-semibold text-[#10281E]"
                                >
                                  {MATERIAL_FILTER_CATEGORY_OPTIONS.map((cat) => (
                                    <option key={cat} value={cat}>
                                      {cat}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Live Stock Status *
                                </label>
                                <select
                                  value={matAvailabilityStatus}
                                  onChange={(e) =>
                                    setMatAvailabilityStatus(
                                      e.target.value as MaterialStockStatus
                                    )
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm font-semibold text-[#10281E]"
                                >
                                  {MATERIAL_STOCK_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                Short Card Summary / Tagline *
                              </label>
                              <input
                                type="text"
                                value={matShortTagline}
                                onChange={(e) => setMatShortTagline(e.target.value)}
                                placeholder="1-sentence summary of this coconut material..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                Full Material Description * (Shown on Products Page)
                              </label>
                              <textarea
                                rows={3}
                                value={matDescription}
                                onChange={(e) => setMatDescription(e.target.value)}
                                placeholder="Detailed overview of sourcing, grading, moisture, and buyer suitability..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Key Characteristics (One per line)
                                </label>
                                <textarea
                                  rows={3}
                                  value={matKeyCharacteristicsText}
                                  onChange={(e) =>
                                    setMatKeyCharacteristicsText(e.target.value)
                                  }
                                  placeholder="Matured brown husks&#10;Sun-dried and screened..."
                                  className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Common Applications (One per line)
                                </label>
                                <textarea
                                  rows={3}
                                  value={matCommonApplicationsText}
                                  onChange={(e) =>
                                    setMatCommonApplicationsText(e.target.value)
                                  }
                                  placeholder="Processing units&#10;Horticultural substrate..."
                                  className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Packing &amp; Supply Format *
                                </label>
                                <input
                                  type="text"
                                  value={matSupplyFormat}
                                  onChange={(e) => setMatSupplyFormat(e.target.value)}
                                  className="w-full px-3.5 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                  Order Volume / MOQ *
                                </label>
                                <input
                                  type="text"
                                  value={matMoq}
                                  onChange={(e) => setMatMoq(e.target.value)}
                                  className="w-full px-3.5 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                Yard Dispatch / Lead-Time Note
                              </label>
                              <input
                                type="text"
                                value={matLeadTimeNote}
                                onChange={(e) => setMatLeadTimeNote(e.target.value)}
                                placeholder="Optional live yard note displayed on product card..."
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Sticky Modal Footer */}
                      <div className="px-6 py-4 sm:px-8 bg-[#F9F6F0] border-t border-[#10281E]/10 flex flex-wrap items-center justify-between gap-4 shrink-0">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#10281E] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={matPublished}
                            onChange={(e) => setMatPublished(e.target.checked)}
                            className="rounded border-[#10281E]/30 text-[#10281E] focus:ring-[#10281E]"
                          />
                          <span>Visible on public catalog</span>
                        </label>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={closeMaterialEditor}
                            className="px-4 py-2.5 rounded-xl bg-white border border-[#10281E]/15 text-xs font-semibold text-[#485E50] hover:text-[#10281E]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveMaterial}
                            disabled={savingMaterialSlug !== '' || uploadingPhoto}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] disabled:opacity-60 text-[#F9F6F0] text-xs font-semibold transition-colors shadow-sm"
                          >
                            <MatIcon className="!w-4 !h-4 !text-[16px]">save</MatIcon>
                            <span>
                              {savingMaterialSlug
                                ? 'Publishing to Site...'
                                : 'Save & Publish Material'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CATALOG MATERIAL CARDS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {materials.map((mat, idx) => (
                    <div
                      key={mat.slug || mat.id || `material-${idx}`}
                      className="rounded-3xl bg-white border border-[#10281E]/12 overflow-hidden warm-card-shadow flex flex-col justify-between"
                    >
                      <div>
                        {/* Card Top Photo Banner (Clickable to Edit) */}
                        <div className="group relative h-48 bg-[#10281E] overflow-hidden">
                          <img
                            src={mat.image}
                            alt={mat.imageAlt || mat.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/85 via-[#0D2118]/25 to-transparent" />

                          <button
                            type="button"
                            onClick={() => openMaterialEditor(mat)}
                            className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#10281E] text-[11px] font-semibold shadow-sm transition-all"
                          >
                            <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                              photo_camera
                            </MatIcon>
                            <span>Change Photo</span>
                          </button>

                          <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-[#10281E]/90 text-[#F9F6F0] text-[11px] font-semibold border border-[#D49A45]/40">
                              {mat.highlightBadge}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStockBadgeClass(
                                mat.availabilityStatus
                              )}`}
                            >
                              {getStockLabel(mat.availabilityStatus)}
                            </span>
                          </div>

                          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D49A45] block">
                                {mat.category}
                              </span>
                              <h3 className="text-lg font-display font-semibold text-white">
                                {mat.name}
                              </h3>
                            </div>
                            <span className="px-2.5 py-1 rounded-md bg-white/15 text-white text-[11px] font-medium backdrop-blur-sm">
                              {mat.filterCategory}
                            </span>
                          </div>
                        </div>

                        {/* Card Summary Details */}
                        <div className="p-6 space-y-4">
                          <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed line-clamp-2">
                            {mat.shortTagline || mat.description}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#F9F6F0] p-3.5 border border-[#10281E]/8 text-xs">
                            <div>
                              <span className="text-[#485E50] block text-[11px]">
                                Packing Format:
                              </span>
                              <span className="font-semibold text-[#10281E] line-clamp-1">
                                {mat.supplyFormat}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#485E50] block text-[11px]">
                                MOQ / Volume:
                              </span>
                              <span className="font-semibold text-[#10281E] line-clamp-1">
                                {mat.moq}
                              </span>
                            </div>
                          </div>

                          {mat.leadTimeNote && (
                            <p className="text-xs text-[#8C5828] flex items-center gap-1.5">
                              <MatIcon className="!w-4 !h-4 !text-[15px]">
                                local_shipping
                              </MatIcon>
                              <span className="truncate">{mat.leadTimeNote}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Actions Footer */}
                      <div className="px-6 pb-5 pt-3 border-t border-[#10281E]/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openMaterialEditor(mat)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs font-semibold transition-colors"
                          >
                            <MatIcon className="!w-4 !h-4 !text-[15px]">edit</MatIcon>
                            <span>Edit Photo &amp; Details</span>
                          </button>

                          {savedMaterialSlug === mat.slug && (
                            <span className="text-xs font-semibold text-[#1E8E5A] inline-flex items-center gap-1">
                              <MatIcon className="!w-4 !h-4 !text-[15px]">
                                check_circle
                              </MatIcon>
                              Saved
                            </span>
                          )}
                        </div>

                        {!isCoreCatalogMaterial(mat.slug) && (
                          <div>
                            {confirmDeleteMaterialSlug === mat.slug ? (
                              <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl">
                                <button
                                  type="button"
                                  onClick={() => confirmDeleteMaterial(mat.slug)}
                                  className="text-xs font-semibold text-red-700 hover:underline"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMaterialSlug('')}
                                  className="text-xs text-[#485E50] ml-1"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMaterialSlug(mat.slug)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#9E3B24] hover:bg-[#9E3B24]/10"
                              >
                                <MatIcon className="!w-4 !h-4 !text-[15px]">
                                  delete_outline
                                </MatIcon>
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECTION 3: SITE PHOTOS & SECTION IMAGES MANAGER */}
            {/* ============================================================== */}
            {activeSection === 'images' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-[#10281E]/10 p-5 sm:p-6 warm-card-shadow space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-display font-semibold text-[#10281E]">
                          Website Section Photos &amp; Copy Manager
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EFE8DC] text-[#10281E] text-[11px] font-semibold">
                          {customizedSlotCount} / {SITE_IMAGE_SLOTS.length} Customized
                        </span>
                        {firebase.r2Status.configured ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E5EFE8] text-[#10281E] border border-[#1E8E5A]/30 text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1E8E5A]" />
                            {firebase.r2Status.publicBaseUrl
                              ? `R2 CDN Active (${firebase.r2Status.publicBaseUrl})`
                              : 'R2 Storage Ready (App Proxy)'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D49A45]/18 text-[#8C5828] border border-[#D49A45]/40 text-[11px] font-semibold">
                            <MatIcon className="!w-3.5 !h-3.5 !text-[13px]">
                              photo_library
                            </MatIcon>
                            Yard Library &amp; HTTPS URLs Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#485E50]">
                        Click any photo card below to change its photograph, alt description, or section text. Uploads go directly to Cloudflare R2 and link back via URL in Firestore.
                      </p>
                    </div>

                    {/* Search Section Photos */}
                    <div className="relative w-full lg:w-72 shrink-0">
                      <MatIcon className="!w-4 !h-4 !text-[16px] text-[#485E50] absolute left-3 top-1/2 -translate-y-1/2">
                        search
                      </MatIcon>
                      <input
                        type="search"
                        value={imageSearchQuery}
                        onChange={(e) => setImageSearchQuery(e.target.value)}
                        placeholder="Find photo (e.g. Core Range, Why Choose)..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21] focus:outline-none focus:ring-2 focus:ring-[#10281E]"
                      />
                    </div>
                  </div>

                  {/* Page Filter Pills with Counts */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#10281E]/8">
                    {SITE_IMAGE_PAGE_TABS.map((pageTab) => (
                      <button
                        key={pageTab}
                        type="button"
                        onClick={() => setImagePageFilter(pageTab)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          imagePageFilter === pageTab
                            ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                            : 'bg-[#F4EFE6] text-[#485E50] hover:text-[#10281E]'
                        }`}
                      >
                        <span>{pageTab === 'All' ? 'All Pages' : `${pageTab} Page`}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                            imagePageFilter === pageTab
                              ? 'bg-white/15 text-white'
                              : 'bg-black/8 text-[#485E50]'
                          }`}
                        >
                          {imagePageCounts[pageTab]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {imageSlotError && !editingImageSlot && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-800 flex items-center gap-2.5">
                    <MatIcon className="!w-4 !h-4 !text-[18px] shrink-0">error_outline</MatIcon>
                    <span>{imageSlotError}</span>
                  </div>
                )}

                {/* ACTIVE SLOT EDITOR MODAL */}
                {editingImageSlot && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="slot-editor-title"
                    onClick={closeImageSlotEditor}
                    className="fixed inset-0 z-50 bg-[#0D2118]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="w-full max-w-5xl rounded-3xl bg-white border border-[#10281E]/15 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
                    >
                      {/* Sticky Modal Header */}
                      <div className="px-6 py-4 sm:px-8 sm:py-5 bg-[#F9F6F0] border-b border-[#10281E]/10 flex items-center justify-between gap-4 shrink-0">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8C5828]">
                            {editingImageSlot.page} Page · {editingImageSlot.section}
                          </span>
                          <h3
                            id="slot-editor-title"
                            className="text-lg sm:text-2xl font-display font-semibold text-[#10281E] mt-0.5"
                          >
                            {editingImageSlot.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={closeImageSlotEditor}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#10281E]/15 text-xs font-semibold text-[#485E50] hover:text-[#10281E] transition-colors"
                        >
                          <MatIcon className="!w-4 !h-4 !text-[16px]">close</MatIcon>
                          <span>Close</span>
                        </button>
                      </div>

                      {/* Scrollable Modal Body */}
                      <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
                        {imageSlotError && (
                          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2.5">
                            <MatIcon className="!w-4 !h-4 !text-[18px] shrink-0 mt-0.5">
                              error_outline
                            </MatIcon>
                            <span>{imageSlotError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                          {/* Left Preview & Location Context */}
                          <div className="lg:col-span-6 space-y-3.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#10281E]">
                                Live Section Preview
                              </span>
                              <span className="text-[#485E50]">
                                {editingImageSlot.recommendedRatio}
                              </span>
                            </div>

                            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#10281E] border border-[#10281E]/15 flex items-center justify-center">
                              {slotImageUrl && !slotImageBroken ? (
                                <>
                                  <img
                                    src={slotImageUrl}
                                    alt={slotImageAlt || editingImageSlot.title}
                                    onError={() => setSlotImageBroken(true)}
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2118]/75 via-transparent to-transparent" />
                                </>
                              ) : (
                                <div className="text-center p-6 space-y-2 text-[#EFE8DC]/80">
                                  <MatIcon className="!w-8 !h-8 !text-[28px] text-[#D49A45] mx-auto">
                                    {slotImageBroken ? 'broken_image' : 'format_quote'}
                                  </MatIcon>
                                  <p className="text-xs font-medium">
                                    {slotImageBroken
                                      ? 'Preview could not load from that URL'
                                      : 'Optional Photo Not Set'}
                                  </p>
                                </div>
                              )}
                              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs text-white">
                                <span className="truncate font-medium">
                                  {slotImageAlt || editingImageSlot.title}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#D49A45] text-[#0D2118] text-[10px] font-bold uppercase shrink-0">
                                  {editingImageSlot.page}
                                </span>
                              </div>
                            </div>

                            <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/10 p-4 space-y-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C5828] block">
                                Where This Appears
                              </span>
                              <p className="text-xs text-[#1C2A21] leading-relaxed">
                                {editingImageSlot.description}
                              </p>
                            </div>
                          </div>

                          {/* Right Controls: 3-Tab Image Picker + Alt + Structured Section Text */}
                          <div className="lg:col-span-6 space-y-4">
                            <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/12 p-4 space-y-3.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#10281E]">
                                  Choose New Photo
                                </span>
                                {editingImageSlot.allowEmptyImage && slotImageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSlotImageUrl('')}
                                    className="text-[11px] font-semibold text-[#9E3B24] hover:underline"
                                  >
                                    Remove Photo
                                  </button>
                                )}
                              </div>

                              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFE8DC]">
                                <button
                                  type="button"
                                  onClick={() => setSlotImageTab('library')}
                                  className={`px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    slotImageTab === 'library'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  Yard Library
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSlotImageTab('url')}
                                  className={`px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    slotImageTab === 'url'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  Paste URL
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSlotImageTab('upload')}
                                  className={`inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                                    slotImageTab === 'upload'
                                      ? 'bg-[#10281E] text-[#F9F6F0] shadow-xs'
                                      : 'text-[#485E50] hover:text-[#10281E]'
                                  }`}
                                >
                                  <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                                    cloud_upload
                                  </MatIcon>
                                  <span>Upload File</span>
                                </button>
                              </div>

                              {slotImageTab === 'library' && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                  {SITE_ASSET_IMAGE_PRESETS.map((preset) => {
                                    const selected = slotImageUrl === preset.url;
                                    return (
                                      <button
                                        key={preset.url}
                                        type="button"
                                        onClick={() => {
                                          setSlotImageUrl(preset.url);
                                          setSlotImageBroken(false);
                                        }}
                                        className={`text-left rounded-xl overflow-hidden border-2 bg-white transition-all ${
                                          selected
                                            ? 'border-[#D49A45] ring-2 ring-[#10281E]'
                                            : 'border-transparent hover:border-[#10281E]/30'
                                        }`}
                                      >
                                        <div className="relative aspect-[16/10] bg-[#10281E]">
                                          <img
                                            src={preset.url}
                                            alt={preset.label}
                                            className="w-full h-full object-cover"
                                          />
                                          {selected && (
                                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#1E8E5A] text-white flex items-center justify-center shadow">
                                              <MatIcon className="!w-3.5 !h-3.5 !text-[13px]">
                                                check
                                              </MatIcon>
                                            </span>
                                          )}
                                        </div>
                                        <span className="block px-2 py-1.5 text-[10px] font-semibold text-[#1C2A21] truncate">
                                          {preset.label}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              {slotImageTab === 'url' && (
                                <div className="space-y-2">
                                  <label className="block text-xs font-semibold text-[#10281E]">
                                    Direct Image URL (HTTPS)
                                  </label>
                                  <input
                                    type="url"
                                    value={slotImageUrl}
                                    onChange={(e) => {
                                      setSlotImageUrl(e.target.value);
                                      setSlotImageBroken(false);
                                    }}
                                    placeholder="https://example.com/your-photo.jpg"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                  />
                                  <p className="text-[11px] text-[#485E50]">
                                    Paste any public <code className="font-mono">https://</code> image link or built-in <code className="font-mono">/assets/images/...</code> path.
                                  </p>
                                </div>
                              )}

                              {slotImageTab === 'upload' && (
                                <div className="space-y-2.5">
                                  {firebase.r2Status.checked && !firebase.r2Status.configured && (
                                    <div className="rounded-xl bg-[#D49A45]/15 border border-[#D49A45]/40 p-2.5 text-[11px] text-[#6E451D] flex items-center justify-between gap-2">
                                      <span className="leading-snug">
                                        {firebase.r2Status.statusReason === 'static-host'
                                          ? 'Status check could not reach /api/r2/status on this host. You can still test uploading below or retry.'
                                          : 'R2 status check reported unconfigured env vars on this host. Retry check or attempt an upload below.'}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={refreshR2Connection}
                                        disabled={checkingR2Status}
                                        className="shrink-0 px-2.5 py-1 rounded-lg bg-white/85 hover:bg-white border border-[#8C5828]/25 text-[11px] font-semibold text-[#10281E]"
                                      >
                                        {checkingR2Status ? 'Checking...' : 'Retry Check'}
                                      </button>
                                    </div>
                                  )}

                                  <label
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      setIsDraggingPhoto(true);
                                    }}
                                    onDragLeave={() => setIsDraggingPhoto(false)}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      setIsDraggingPhoto(false);
                                      const file = e.dataTransfer.files?.[0];
                                      if (file) void uploadSectionSlotFile(file);
                                    }}
                                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                                      isDraggingPhoto
                                        ? 'border-[#10281E] bg-[#E5EFE8]/60'
                                        : 'border-[#10281E]/25 bg-white hover:border-[#10281E]/50'
                                    }`}
                                  >
                                    <MatIcon className="!w-7 !h-7 !text-[26px] text-[#8C5828] mb-1.5">
                                      cloud_upload
                                    </MatIcon>
                                    <span className="text-xs font-semibold text-[#10281E]">
                                      {uploadingPhoto
                                        ? uploadStage === 'optimizing'
                                          ? 'Step 1/2: Optimizing image...'
                                          : 'Step 2/2: Uploading to Cloudflare R2...'
                                        : 'Drag a photo here or click to browse'}
                                    </span>
                                    <span className="text-[11px] text-[#485E50] mt-0.5">
                                      JPG, PNG, or WebP · Uploaded to R2 ({firebase.r2Status.bucketName || 'sanduwaralanka'})
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      onChange={onSectionSlotFileSelected}
                                      disabled={uploadingPhoto}
                                      className="sr-only"
                                    />
                                  </label>

                                  {renderUploadProcessTracker()}

                                  {uploadedR2Message && (
                                    <div className="rounded-xl bg-[#E5EFE8] border border-[#1E8E5A]/30 px-3 py-2 text-[11px] font-medium text-[#10281E] flex items-center gap-2">
                                      <MatIcon className="!w-4 !h-4 !text-[16px] text-[#1E8E5A] shrink-0">
                                        check_circle
                                      </MatIcon>
                                      <span>{uploadedR2Message}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#10281E] mb-1">
                                Image Caption / Alt Text *
                              </label>
                              <input
                                type="text"
                                value={slotImageAlt}
                                onChange={(e) => setSlotImageAlt(e.target.value)}
                                placeholder="Describe this photo for visitors and search engines..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                              />
                            </div>

                            {editingImageSlot.defaultContentText && (() => {
                              const fieldLabels = parseContentFieldMeta(editingImageSlot);
                              const parts = slotContentText.split('|');

                              if (fieldLabels.length > 0) {
                                return (
                                  <div className="pt-3 border-t border-[#10281E]/10 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-semibold text-[#10281E]">
                                        Section Text &amp; Labels
                                      </span>
                                      {editingImageSlot.contentHint && (
                                        <span className="text-[11px] text-[#8C5828]">
                                          {editingImageSlot.contentHint}
                                        </span>
                                      )}
                                    </div>
                                    <div className="space-y-2.5">
                                      {fieldLabels.map((fieldLabel, idx) => {
                                        const value = parts[idx] ?? '';
                                        const isLongField =
                                          fieldLabel.toLowerCase().includes('description') ||
                                          fieldLabel.toLowerCase().includes('bullet') ||
                                          fieldLabel.toLowerCase().includes('paragraph') ||
                                          value.length > 75;
                                        return (
                                          <div key={`${editingImageSlot.slotId}-part-${idx}`}>
                                            <label className="block text-[11px] font-semibold text-[#485E50] mb-1">
                                              {fieldLabel}
                                            </label>
                                            {isLongField ? (
                                              <textarea
                                                rows={2}
                                                value={value}
                                                onChange={(e) =>
                                                  updateSlotContentPart(idx, e.target.value)
                                                }
                                                className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21] leading-relaxed"
                                              />
                                            ) : (
                                              <input
                                                type="text"
                                                value={value}
                                                onChange={(e) =>
                                                  updateSlotContentPart(idx, e.target.value)
                                                }
                                                className="w-full px-3 py-2 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21]"
                                              />
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div className="pt-3 border-t border-[#10281E]/10 space-y-1.5">
                                  <label className="block text-xs font-semibold text-[#10281E]">
                                    {editingImageSlot.contentLabel || 'Section Text & Copy'}
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={slotContentText}
                                    onChange={(e) => setSlotContentText(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs text-[#1C2A21] leading-relaxed"
                                  />
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>

                      {/* Sticky Modal Footer */}
                      <div className="px-6 py-4 sm:px-8 bg-[#F9F6F0] border-t border-[#10281E]/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => resetImageSlot(editingImageSlot)}
                          disabled={savingImageSlotId !== ''}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#10281E]/15 text-xs font-semibold text-[#8C5828] hover:bg-[#8C5828]/10 transition-colors"
                        >
                          <MatIcon className="!w-4 !h-4 !text-[15px]">
                            restart_alt
                          </MatIcon>
                          <span>Restore Default Photo</span>
                        </button>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={closeImageSlotEditor}
                            className="px-4 py-2.5 rounded-xl bg-white border border-[#10281E]/15 text-xs font-semibold text-[#485E50] hover:text-[#10281E]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={saveImageSlot}
                            disabled={savingImageSlotId !== '' || uploadingPhoto}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] disabled:opacity-60 text-[#F9F6F0] text-xs font-semibold transition-colors shadow-sm"
                          >
                            <MatIcon className="!w-4 !h-4 !text-[16px]">
                              cloud_upload
                            </MatIcon>
                            <span>
                              {savingImageSlotId
                                ? 'Publishing...'
                                : 'Save & Update Live Section'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* GRID OF ALL SECTION IMAGE SLOTS */}
                {filteredImageSlots.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-[#10281E]/10 p-10 text-center space-y-2 warm-card-shadow">
                    <MatIcon className="!w-8 !h-8 !text-[28px] text-[#8C5828] mx-auto">
                      image_search
                    </MatIcon>
                    <h3 className="text-base font-display font-semibold text-[#10281E]">
                      No Matching Photo Slots
                    </h3>
                    <p className="text-xs text-[#485E50]">
                      Clear your search filter or switch to &ldquo;All Pages&rdquo; to see every website section image.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredImageSlots.map((slot) => (
                      <div
                        key={slot.slotId}
                        className="group rounded-3xl bg-white border border-[#10281E]/12 overflow-hidden warm-card-shadow flex flex-col justify-between transition-all hover:border-[#10281E]/30"
                      >
                        <div>
                          <div
                            onClick={() => openImageSlotEditor(slot)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openImageSlotEditor(slot);
                              }
                            }}
                            className="relative aspect-[16/10] bg-[#10281E] overflow-hidden flex items-center justify-center cursor-pointer"
                          >
                            {getSlotLiveImage(slot) ? (
                              <>
                                <img
                                  src={getSlotLiveImage(slot)}
                                  alt={getSlotLiveAlt(slot)}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/85 via-transparent to-transparent" />
                              </>
                            ) : (
                              <div className="text-center p-5 space-y-1.5 text-[#EFE8DC]/80">
                                <MatIcon className="!w-7 !h-7 !text-[24px] text-[#D49A45] mx-auto">
                                  format_quote
                                </MatIcon>
                                <p className="text-xs font-medium">
                                  Optional Photo Not Set
                                </p>
                              </div>
                            )}

                            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 text-[#10281E] text-[11px] font-semibold shadow-sm">
                              <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                                photo_camera
                              </MatIcon>
                              <span>Change</span>
                            </span>

                            <div className="absolute top-3 left-3 flex items-center gap-1.5">
                              <span className="px-2.5 py-1 rounded-md bg-[#10281E]/90 text-[#D49A45] text-[10px] font-bold uppercase tracking-wider border border-[#D49A45]/30">
                                {slot.page}
                              </span>
                              {isSlotCustomized(slot.slotId) && (
                                <span className="px-2.5 py-1 rounded-md bg-[#1E8E5A] text-white text-[10px] font-bold uppercase tracking-wider">
                                  Custom Live
                                </span>
                              )}
                            </div>

                            <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                              <span className="text-[11px] text-[#EFE8DC]/90 block">
                                {slot.section}
                              </span>
                              <h3 className="text-base font-display font-semibold leading-snug">
                                {slot.title}
                              </h3>
                            </div>
                          </div>

                          <div className="p-5 space-y-2.5">
                            <p className="text-xs text-[#485E50] leading-relaxed">
                              {slot.description}
                            </p>
                            {slot.defaultContentText && (
                              <div className="rounded-xl bg-[#F9F6F0] border border-[#10281E]/8 p-2.5 text-[11px] text-[#1C2A21] line-clamp-2">
                                <span className="font-semibold text-[#8C5828]">
                                  Live Text:
                                </span>{' '}
                                {getSlotLiveText(slot).replace(/\|/g, ' · ')}
                              </div>
                            )}
                            <p className="text-[11px] text-[#8C5828] font-medium">
                              Ratio: {slot.recommendedRatio}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-3 border-t border-[#10281E]/8 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openImageSlotEditor(slot)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10281E] hover:bg-[#193B2D] text-[#F9F6F0] text-xs font-semibold transition-colors"
                          >
                            <MatIcon className="!w-4 !h-4 !text-[15px]">edit_note</MatIcon>
                            <span>Change Photo &amp; Text</span>
                          </button>

                          {savedImageSlotId === slot.slotId ? (
                            <span className="text-xs font-semibold text-[#1E8E5A] inline-flex items-center gap-1">
                              <MatIcon className="!w-4 !h-4 !text-[15px]">
                                check_circle
                              </MatIcon>
                              Updated
                            </span>
                          ) : isSlotCustomized(slot.slotId) ? (
                            <button
                              type="button"
                              onClick={() => resetImageSlot(slot)}
                              className="text-xs font-semibold text-[#8C5828] hover:underline"
                            >
                              Reset Default
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* SECTION 4: LIVE YARD & DISPATCH NOTICES */}
            {/* ============================================================== */}
            {activeSection === 'updates' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Publish New Dispatch Notice */}
                <div className="lg:col-span-5">
                  <form
                    onSubmit={createSupplyNotice}
                    className="rounded-3xl bg-white border border-[#10281E]/12 p-6 sm:p-7 warm-card-shadow space-y-5"
                  >
                    <div className="space-y-1 border-b border-[#10281E]/10 pb-4">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8C5828]">
                        Yard Bulletin Publisher
                      </span>
                      <h2 className="text-xl font-display font-semibold text-[#10281E]">
                        Post a Live Supply or Harvest Notice
                      </h2>
                      <p className="text-xs text-[#485E50]">
                        Published notices appear on the Home and Products pages to inform
                        buyers of fresh batches or seasonal harvest intake.
                      </p>
                    </div>

                    {updateError && (
                      <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                        {updateError}
                      </div>
                    )}

                    {updateSuccess && (
                      <div className="rounded-xl bg-[#E5EFE8] border border-[#10281E]/20 p-3 text-xs text-[#10281E] font-semibold">
                        {updateSuccess}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="noticeTitle"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Notice Title *
                      </label>
                      <input
                        id="noticeTitle"
                        type="text"
                        value={updTitle}
                        onChange={(e) => setUpdTitle(e.target.value)}
                        placeholder="e.g. Fresh Sun-Cured Coconut Husk Chips Batch Ready"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="noticeCategory"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Material Category *
                      </label>
                      <select
                        id="noticeCategory"
                        value={updCategory}
                        onChange={(e) => setUpdCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#10281E] font-medium"
                      >
                        {materialFilterNames.map((matNameOpt, idx) => (
                          <option key={`${matNameOpt}-${idx}`} value={matNameOpt}>
                            {matNameOpt}
                          </option>
                        ))}
                        <option value="General Yard & Dispatch Update">
                          General Yard &amp; Dispatch Update
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="noticeSummary"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Dispatch / Stock Summary *
                      </label>
                      <textarea
                        id="noticeSummary"
                        rows={3}
                        value={updSummary}
                        onChange={(e) => setUpdSummary(e.target.value)}
                        placeholder="Describe current batch quality, moisture level, or approximate volume available for allocation..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="noticeAvailability"
                        className="block text-xs font-semibold text-[#10281E] mb-1.5"
                      >
                        Quick Availability Highlight (Optional)
                      </label>
                      <input
                        id="noticeAvailability"
                        type="text"
                        value={updAvailabilityNote}
                        onChange={(e) => setUpdAvailabilityNote(e.target.value)}
                        placeholder="e.g. Immediate lorry loading available this week"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F6F0] border border-[#10281E]/15 text-xs sm:text-sm text-[#1C2A21]"
                      />
                    </div>

                    {/* Optional Notice Photo Selector */}
                    <div className="rounded-2xl bg-[#F9F6F0] border border-[#10281E]/12 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#10281E]">
                          Optional Batch / Yard Photo
                        </span>
                        {updImage && (
                          <button
                            type="button"
                            onClick={() => setUpdImage('')}
                            className="text-[11px] font-semibold text-[#9E3B24] hover:underline"
                          >
                            Remove Photo
                          </button>
                        )}
                      </div>

                      {updImage && (
                        <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#10281E] border border-[#10281E]/15">
                          <img
                            src={updImage}
                            alt="Notice preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFE8DC]">
                        <button
                          type="button"
                          onClick={() => setUpdImageTab('library')}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                            updImageTab === 'library'
                              ? 'bg-[#10281E] text-[#F9F6F0]'
                              : 'text-[#485E50] hover:text-[#10281E]'
                          }`}
                        >
                          Yard Library
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpdImageTab('url')}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                            updImageTab === 'url'
                              ? 'bg-[#10281E] text-[#F9F6F0]'
                              : 'text-[#485E50] hover:text-[#10281E]'
                          }`}
                        >
                          Paste URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpdImageTab('upload')}
                          className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                            updImageTab === 'upload'
                              ? 'bg-[#10281E] text-[#F9F6F0]'
                              : 'text-[#485E50] hover:text-[#10281E]'
                          }`}
                        >
                          <MatIcon className="!w-3.5 !h-3.5 !text-[14px]">
                            cloud_upload
                          </MatIcon>
                          <span>Upload File</span>
                        </button>
                      </div>

                      {updImageTab === 'library' && (
                        <div className="grid grid-cols-5 gap-1.5">
                          {SITE_ASSET_IMAGE_PRESETS.map((preset) => (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() => setUpdImage(preset.url)}
                              title={preset.label}
                              className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                                updImage === preset.url
                                  ? 'border-[#D49A45] ring-2 ring-[#10281E]'
                                  : 'border-transparent opacity-80 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {updImageTab === 'url' && (
                        <input
                          type="url"
                          value={updImage}
                          onChange={(e) => setUpdImage(e.target.value)}
                          placeholder="https://example.com/batch-photo.jpg"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#10281E]/15 text-xs text-[#1C2A21]"
                        />
                      )}

                      {updImageTab === 'upload' && (
                        <div className="space-y-2.5">
                          {firebase.r2Status.checked && !firebase.r2Status.configured && (
                            <div className="rounded-xl bg-[#D49A45]/15 border border-[#D49A45]/40 p-2.5 text-[11px] text-[#6E451D] flex items-center justify-between gap-2">
                              <span>
                                {firebase.r2Status.statusReason === 'static-host'
                                  ? 'Status check could not reach /api/r2/status on this host. You can still test uploading below or retry.'
                                  : 'R2 status check reported unconfigured env vars on this host. Retry or test upload below.'}
                              </span>
                              <button
                                type="button"
                                onClick={refreshR2Connection}
                                disabled={checkingR2Status}
                                className="shrink-0 px-2.5 py-1 rounded-lg bg-white/85 hover:bg-white border border-[#8C5828]/25 font-semibold text-[#10281E]"
                              >
                                {checkingR2Status ? 'Checking...' : 'Retry'}
                              </button>
                            </div>
                          )}

                          <label
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDraggingPhoto(true);
                            }}
                            onDragLeave={() => setIsDraggingPhoto(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingPhoto(false);
                              const file = e.dataTransfer.files?.[0];
                              if (file) void uploadSupplyUpdatePhotoFile(file);
                            }}
                            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-colors ${
                              isDraggingPhoto
                                ? 'border-[#10281E] bg-[#E5EFE8]/60'
                                : 'border-[#10281E]/25 bg-white hover:border-[#10281E]/50'
                            }`}
                          >
                            <MatIcon className="!w-6 !h-6 !text-[22px] text-[#8C5828] mb-1">
                              cloud_upload
                            </MatIcon>
                            <span className="text-xs font-semibold text-[#10281E]">
                              {uploadingPhoto
                                ? uploadStage === 'optimizing'
                                  ? 'Step 1/2: Optimizing image...'
                                  : 'Step 2/2: Uploading to Cloudflare R2...'
                                : 'Drag batch photo here or click to browse'}
                            </span>
                            <span className="text-[10px] text-[#485E50] mt-0.5">
                              JPG, PNG, or WebP · Uploaded to R2 ({firebase.r2Status.bucketName || 'sanduwaralanka'})
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={onSupplyUpdatePhotoFileSelected}
                              disabled={uploadingPhoto}
                              className="sr-only"
                            />
                          </label>

                          {renderUploadProcessTracker()}

                          {uploadedR2Message && updImage && (
                            <div className="rounded-xl bg-[#E5EFE8] border border-[#1E8E5A]/30 px-3 py-2 text-[11px] font-medium text-[#10281E] flex items-center gap-2">
                              <MatIcon className="!w-4 !h-4 !text-[15px] text-[#1E8E5A] shrink-0">
                                check_circle
                              </MatIcon>
                              <span>{uploadedR2Message}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#10281E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={updPublished}
                        onChange={(e) => setUpdPublished(e.target.checked)}
                        className="rounded border-[#10281E]/30 text-[#10281E] focus:ring-[#10281E]"
                      />
                      <span>Publish immediately to live website</span>
                    </label>

                    <button
                      type="submit"
                      disabled={creatingUpdate || uploadingPhoto}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#10281E] hover:bg-[#193B2D] disabled:opacity-50 text-[#F9F6F0] text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <MatIcon className="!w-4 !h-4 !text-[17px]">publish</MatIcon>
                      <span>
                        {creatingUpdate ? 'Publishing...' : 'Publish Dispatch Notice'}
                      </span>
                    </button>
                  </form>
                </div>

                {/* Right Column: Existing Supply Notices */}
                <div className="lg:col-span-7 space-y-4">
                  {updates.length === 0 ? (
                    <div className="rounded-3xl bg-white border border-[#10281E]/10 p-10 text-center space-y-2 warm-card-shadow">
                      <MatIcon className="!w-8 !h-8 !text-[30px] text-[#8C5828] mx-auto">
                        campaign
                      </MatIcon>
                      <h3 className="text-lg font-display font-semibold text-[#10281E]">
                        No Dispatch Notices Posted Yet
                      </h3>
                      <p className="text-xs sm:text-sm text-[#485E50] max-w-md mx-auto">
                        Use the form on the left to post live harvest, sun-curing, or stock
                        bulletins for trade buyers.
                      </p>
                    </div>
                  ) : (
                    updates.map((notice, idx) => (
                      <article
                        key={notice.id || `notice-${idx}`}
                        className="rounded-2xl bg-white border border-[#10281E]/12 p-5 sm:p-6 warm-card-shadow space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-md bg-[#EFE8DC] text-[#10281E] text-xs font-semibold">
                              {notice.category}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                notice.published
                                  ? 'bg-[#E5EFE8] text-[#1E8E5A]'
                                  : 'bg-[#F4EFE6] text-[#485E50]'
                              }`}
                            >
                              {notice.published ? 'Live on Website' : 'Draft / Hidden'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleUpdatePublished(notice)}
                              className="px-3 py-1 rounded-lg border border-[#10281E]/15 text-xs font-semibold text-[#10281E] hover:bg-[#10281E]/5"
                            >
                              {notice.published ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSupplyNotice(notice.id)}
                              className="p-1.5 rounded-lg text-[#9E3B24] hover:bg-[#9E3B24]/10"
                              title="Delete notice"
                            >
                              <MatIcon className="!w-4 !h-4 !text-[16px]">
                                delete_outline
                              </MatIcon>
                            </button>
                          </div>
                        </div>

                        {notice.image && (
                          <div className="aspect-[16/9] max-h-48 rounded-xl overflow-hidden bg-[#10281E] border border-[#10281E]/10">
                            <img
                              src={notice.image}
                              alt={notice.imageAlt || notice.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <h3 className="text-lg font-display font-semibold text-[#10281E]">
                          {notice.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#485E50] leading-relaxed">
                          {notice.summary}
                        </p>

                        {notice.availabilityNote && (
                          <p className="text-xs font-semibold text-[#8C5828] pt-1">
                            • {notice.availabilityNote}
                          </p>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECTION 5: GOOGLE DRIVE SITE VIDEOS */}
            {/* ============================================================== */}
            {activeSection === 'videos' && (
              <AdminDriveVideosPanel videos={videos} formatDate={formatDate} />
            )}
          </div>
        )}
      </div>
    </main>
  );
};
