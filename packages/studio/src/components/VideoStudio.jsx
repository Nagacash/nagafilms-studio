"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { generateVideo, generateI2V, processV2V, uploadFile, createCharacterSheet, trainOmniCharacter } from "../muapi.js";
import {
  t2vModels,
  i2vModels,
  v2vModels,
  getAspectRatiosForVideoModel,
  getDurationsForModel,
  getResolutionsForVideoModel,
  getAspectRatiosForI2VModel,
  getDurationsForI2VModel,
  getResolutionsForI2VModel,
  getModesForModel,
  getMaxImagesForI2VModel,
  getI2VModelById,
} from "../models.js";
import LiveModelDropdown from "./LiveModelDropdown.jsx";
import StudioEmptyState from "./StudioEmptyState.jsx";
import { SHOWCASE_CLIPS } from "../showcase.js";
import StudioSpecStrip from "./StudioSpecStrip.jsx";
import { useLiveModels, creditLabel } from "../useLiveModels.js";
import CharacterLibrary, { loadLibrary, rememberCharacter } from "./CharacterLibrary.jsx";
import { modelLabel, readablePrompt, restoreTags, showNames } from "../displayText.js";
import DownloadMenu from "./DownloadMenu.jsx";
import GalleryDeleteButton from "./GalleryDeleteButton.jsx";
import { AiGeneratedMark, AiFullscreenCaption } from "./AiGeneratedMark.jsx";
import { removeHistoryEntry, deleteGenerationRecord } from "../galleryHistory.js";
import { getGenerationCharge } from "../walletEvents.js";
import GalleryKeepBar from "./GalleryKeepBar.jsx";
import {
  isI2vModelId,
  isLiveI2vModel,
  isLiveT2vModel,
  isPremiumI2vModel,
  pickI2vTargetOnImageUpload,
  resolveModelEndpoint,
} from "../videoModelSelection.js";

// ── tiny helpers ──────────────────────────────────────────────────────────────

function getQualitiesForModel(modelList, modelId) {
  const model = modelList.find((m) => m.id === modelId);
  return model?.inputs?.quality?.enum || [];
}

// ── SVG icons (kept inline to avoid extra deps) ───────────────────────────────

const CheckSvg = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#bef264"
    strokeWidth="4"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const VideoIconSvg = ({ className }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className={className}
  >
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
  </svg>
);

const VideoReadySvg = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="text-accent"
  >
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    <polyline points="7 10 10 13 15 8" stroke="#bef264" strokeWidth="2.5" />
  </svg>
);

// ── Dropdown components ───────────────────────────────────────────────────────

function DropdownItem({ label, selected, onClick }) {
  return (
    <div
      className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl cursor-pointer transition-all group"
      onClick={onClick}
    >
      <span className="text-xs font-bold text-white opacity-80 group-hover:opacity-100 capitalize">
        {label}
      </span>
      {selected && <CheckSvg />}
    </div>
  );
}

// ── Control button ────────────────────────────────────────────────────────────

function ControlBtn({ icon, label, onClick, style }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className="flex items-center gap-1.5 md:gap-2.5 px-3 md:px-4 py-2 md:py-2.5 bg-white/5 hover:bg-white/10 rounded-xl md:rounded-2xl transition-all border border-white/5 group whitespace-nowrap"
    >
      {icon}
      <span className="text-xs font-bold text-white group-hover:text-accent transition-colors">
        {label}
      </span>
      <svg
        width="10"
        height="10"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        className="opacity-20 group-hover:opacity-100 transition-opacity"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

// ── Dropdown panel ─────────────────────────────────────────────────────────────
// Rendered inside a `relative` wrapper div; floats above the anchor button.

// ── Main component ────────────────────────────────────────────────────────────

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isGenerationUuid(id) {
  return typeof id === "string" && UUID_RE.test(id);
}

export default function VideoStudio({
  apiKey,
  onGenerationComplete,
  historyItems,
  droppedFiles,
  onFilesHandled,
  filmCraftEnabled = false,
  motionEnabled = false,
}) {
  const PERSIST_KEY = "hg_video_studio_persistent";

  // ── mode state ──
  const [imageMode, setImageMode] = useState(false); // i2v
  const [v2vMode, setV2vMode] = useState(false);

  // ── model / params ──
  const defaultModel = t2vModels[0];
  const [selectedModel, setSelectedModel] = useState(defaultModel.id);
  const [selectedModelName, setSelectedModelName] = useState(defaultModel.name);
  const [selectedModelEndpoint, setSelectedModelEndpoint] = useState(
    defaultModel.endpoint || defaultModel.id,
  );
  const { models: liveCostModels } = useLiveModels(imageMode ? "i2v" : "t2v");
  const selectedCost = creditLabel(liveCostModels.find((m) => m.id === selectedModel));
  const [selectedAr, setSelectedAr] = useState(
    defaultModel.inputs?.aspect_ratio?.default || "16:9",
  );
  const [selectedDuration, setSelectedDuration] = useState(
    defaultModel.inputs?.duration?.default || 5,
  );
  const [selectedResolution, setSelectedResolution] = useState(
    defaultModel.inputs?.resolution?.default || "",
  );
  const [selectedQuality, setSelectedQuality] = useState(
    defaultModel.inputs?.quality?.default || "",
  );
  const [selectedMode, setSelectedMode] = useState("");

  // Exact price for the settings picked (the "from ~N" label is only the floor).
  const [exactCost, setExactCost] = useState(null);
  useEffect(() => {
    setExactCost(null);
    if (!selectedModel) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/estimate", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            // The model id, not the endpoint path: the price lookup matches ids.
            model: selectedModel,
            params: {
              aspect_ratio: selectedAr,
              duration: selectedDuration,
              resolution: selectedResolution,
              quality: selectedQuality,
              mode: selectedMode,
            },
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data.costCredits === "number") setExactCost(data.costCredits);
      } catch {
        /* keep the floor label */
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedModel, selectedAr, selectedDuration, selectedResolution, selectedQuality, selectedMode]);

  // ── upload progress ──
  const [imageProgress, setImageProgress] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);

  // ── control visibility ──
  const [showAr, setShowAr] = useState(true);
  const [showDuration, setShowDuration] = useState(true);
  const [showResolution, setShowResolution] = useState(false);
  const [showQuality, setShowQuality] = useState(false);
  const [showMode, setShowMode] = useState(false);

  // ── uploads ──
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);
  const [imageUploading, setImageUploading] = useState(false);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [imageStudioOutputs, setImageStudioOutputs] = useState([]);
  const [uploadedEndImageUrl, setUploadedEndImageUrl] = useState(null);
  const [endImageUploading, setEndImageUploading] = useState(false);
  const [endImageProgress, setEndImageProgress] = useState(0);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [uploadedVideoName, setUploadedVideoName] = useState(null);

  // ── generation / canvas ──
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(null);
  const [fullscreenUrl, setFullscreenUrl] = useState(null);
  const [canvasUrl, setCanvasUrl] = useState(null);
  const [canvasModel, setCanvasModel] = useState(null);
  const [showCanvas, setShowCanvas] = useState(false);
  const [lastGenerationId, setLastGenerationId] = useState(null);
  const [lastGenerationModel, setLastGenerationModel] = useState(null);

  // ── history ──
  const [localHistory, setLocalHistory] = useState([]);
  const [activeHistoryIdx, setActiveHistoryIdx] = useState(0);
  const [filmCraftSelected, setFilmCraftSelected] = useState(() => new Set());
  const [filmCraftBusy, setFilmCraftBusy] = useState(false);
  const [filmCraftError, setFilmCraftError] = useState("");
  const [motionBusy, setMotionBusy] = useState(false);
  const [motionError, setMotionError] = useState("");
  const handoffSelectEnabled = filmCraftEnabled || motionEnabled;

  // ── dropdown ──
  const [openDropdown, setOpenDropdown] = useState(null); // 'model'|'ar'|'duration'|'resolution'|'quality'|'mode'|null

  // ── prompt ──
  const [prompt, setPrompt] = useState("");
  const [promptDisabled, setPromptDisabled] = useState(false);

  // ── refs ──
  const containerRef = useRef(null);
  const textareaRef = useRef(null);
  const dropdownRef = useRef(null);
  const imageFileInputRef = useRef(null);
  const endImageFileInputRef = useRef(null);
  const videoFileInputRef = useRef(null);
  const resultVideoRef = useRef(null);
  const hasRestored = useRef(false);

  // ── derived data ──
  const history = historyItems ?? localHistory;

  const getCurrentModels = useCallback(() => {
    if (v2vMode) return v2vModels;
    return imageMode ? i2vModels : t2vModels;
  }, [imageMode, v2vMode]);

  const getCurrentAspectRatios = useCallback(
    (id) =>
      imageMode
        ? getAspectRatiosForI2VModel(id)
        : getAspectRatiosForVideoModel(id),
    [imageMode],
  );

  const getCurrentDurations = useCallback(
    (id) =>
      imageMode ? getDurationsForI2VModel(id) : getDurationsForModel(id),
    [imageMode],
  );

  const getCurrentResolutions = useCallback(
    (id) =>
      imageMode
        ? getResolutionsForI2VModel(id)
        : getResolutionsForVideoModel(id),
    [imageMode],
  );

  const getCurrentModel = useCallback(
    () => getCurrentModels().find((m) => m.id === selectedModel),
    [getCurrentModels, selectedModel],
  );

  const isMotionControlSelection = useCallback(
    (modelId, isV2v) => {
      if (!isV2v) return false;
      const m = v2vModels.find((x) => x.id === modelId);
      return !!m?.imageField;
    },
    [],
  );

  // ── update controls when model/mode changes ──────────────────────────────
  const applyControlsForModel = useCallback(
    (modelId, isImageMode, isV2vMode) => {
      if (isV2vMode) {
        setShowAr(false);
        setShowDuration(false);
        setShowResolution(false);
        setShowQuality(false);
        setShowMode(false);
        return;
      }

      const modelList = isImageMode ? i2vModels : t2vModels;
      const model = modelList.find((m) => m.id === modelId);

      const ars = isImageMode
        ? getAspectRatiosForI2VModel(modelId)
        : getAspectRatiosForVideoModel(modelId);
      if (ars.length > 0) {
        setSelectedAr(ars[0]);
        setShowAr(true);
      } else {
        setShowAr(false);
      }

      const durations = isImageMode
        ? getDurationsForI2VModel(modelId)
        : getDurationsForModel(modelId);
      if (durations.length > 0) {
        setSelectedDuration(durations[0]);
        setShowDuration(true);
      } else {
        setShowDuration(false);
      }

      const resolutions = isImageMode
        ? getResolutionsForI2VModel(modelId)
        : getResolutionsForVideoModel(modelId);
      if (resolutions.length > 0) {
        setSelectedResolution(resolutions[0]);
        setShowResolution(true);
      } else {
        setShowResolution(false);
      }

      const qualities = getQualitiesForModel(modelList, modelId);
      if (qualities.length > 0) {
        setSelectedQuality(model?.inputs?.quality?.default || qualities[0]);
        setShowQuality(true);
      } else {
        setSelectedQuality("");
        setShowQuality(false);
      }

      const modes = getModesForModel(modelId);
      if (modes.length > 0) {
        setSelectedMode(model?.inputs?.mode?.default || modes[0]);
        setShowMode(true);
      } else {
        setSelectedMode("");
        setShowMode(false);
      }
    },
    [],
  );

  const applyImageUploadModeSwitch = useCallback(
    (notify = true) => {
      if (imageMode && isI2vModelId(selectedModel)) {
        const endpoint =
          selectedModelEndpoint ||
          getI2VModelById(selectedModel)?.endpoint ||
          selectedModel;
        setSelectedModelEndpoint(endpoint);
        return;
      }

      const target = pickI2vTargetOnImageUpload(selectedModel);
      setImageMode(true);
      setSelectedModel(target.modelId);
      setSelectedModelName(target.modelName);
      setSelectedModelEndpoint(target.endpoint);
      applyControlsForModel(target.modelId, true, false);
      if (notify && target.switched && target.reason) {
        alert(target.reason);
      }
    },
    [
      imageMode,
      selectedModel,
      selectedModelEndpoint,
      applyControlsForModel,
    ],
  );

  // ── Persistence: Load ────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PERSIST_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.imageMode !== undefined) setImageMode(data.imageMode);
        if (data.v2vMode !== undefined) setV2vMode(data.v2vMode);
        if (data.selectedModel) setSelectedModel(data.selectedModel);
        if (data.selectedModelName) setSelectedModelName(data.selectedModelName);
        if (data.selectedModelEndpoint) {
          setSelectedModelEndpoint(data.selectedModelEndpoint);
        } else if (data.selectedModel) {
          const restoredEndpoint =
            getI2VModelById(data.selectedModel)?.endpoint ||
            t2vModels.find((m) => m.id === data.selectedModel)?.endpoint ||
            data.selectedModel;
          setSelectedModelEndpoint(restoredEndpoint);
        }
        if (data.selectedAr) setSelectedAr(data.selectedAr);
        if (data.selectedDuration) setSelectedDuration(data.selectedDuration);
        if (data.selectedResolution) setSelectedResolution(data.selectedResolution);
        if (data.selectedQuality) setSelectedQuality(data.selectedQuality);
        if (data.selectedMode) setSelectedMode(data.selectedMode);
        if (data.uploadedImageUrl) {
          setUploadedImageUrl(data.uploadedImageUrl);
          setUploadedImageUrls(
            Array.isArray(data.uploadedImageUrls) && data.uploadedImageUrls.length
              ? data.uploadedImageUrls
              : [data.uploadedImageUrl],
          );
        }
        if (data.uploadedVideoUrl) setUploadedVideoUrl(data.uploadedVideoUrl);
        if (data.uploadedVideoName) setUploadedVideoName(data.uploadedVideoName);
        if (data.prompt) setPrompt(data.prompt);
        if (data.localHistory) setLocalHistory(data.localHistory);

        // Update control visibility based on restored model/mode
        applyControlsForModel(
          data.selectedModel || defaultModel.id,
          !!data.imageMode,
          !!data.v2vMode
        );
      }
    } catch (err) {
      console.warn("Failed to load VideoStudio persistence:", err);
    } finally {
      hasRestored.current = true;
    }
  }, [applyControlsForModel, defaultModel.id]);

  // ── Adjust height on load ────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      if (textareaRef.current) {
        const el = textareaRef.current;
        el.style.height = "auto";
        const maxH = window.innerWidth < 768 ? 150 : 250;
        el.style.height = Math.min(el.scrollHeight, maxH) + "px";
      }
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // ── Persistence: Save ────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const state = {
          imageMode,
          v2vMode,
          selectedModel,
          selectedModelName,
          selectedModelEndpoint,
          selectedAr,
          selectedDuration,
          selectedResolution,
          selectedQuality,
          selectedMode,
          uploadedImageUrl,
          uploadedImageUrls,
          uploadedVideoUrl,
          uploadedVideoName,
          prompt,
          localHistory,
        };
        localStorage.setItem(PERSIST_KEY, JSON.stringify(state));
      } catch (err) {
        console.warn("Failed to save VideoStudio persistence:", err);
      }
    }, 500); // 500ms debounce
    return () => clearTimeout(timer);
  }, [
    imageMode,
    v2vMode,
    selectedModel,
    selectedModelName,
    selectedModelEndpoint,
    selectedAr,
    selectedDuration,
    selectedResolution,
    selectedQuality,
    selectedMode,
    uploadedImageUrl,
    uploadedVideoUrl,
    uploadedVideoName,
    prompt,
    localHistory,
  ]);

  // ── Derived UI values ────────────────────────────────────────────────────

  const processDroppedImage = async (file) => {
    if (file.size > 10 * 1024 * 1024) {
      alert("Image exceeds 10MB limit.");
      return;
    }
    setImageUploading(true);
    setImageProgress(0);
    try {
      const url = await uploadFile(apiKey, file, (pct) => {
        setImageProgress(pct);
      });
      const limit = imageMode ? getMaxImagesForI2VModel(selectedModel) : 1;
      setUploadedImageUrls((prev) => {
        const next = limit === 1 ? [url] : [...prev, url].slice(0, Math.max(1, limit));
        setUploadedImageUrl(next[0] || null);
        return next;
      });
      setUploadedVideoUrl(null);
      setUploadedVideoName(null);
      setV2vMode(false);
      applyImageUploadModeSwitch();
      setPromptDisabled(false);
    } catch (err) {
      console.error("[VideoStudio] Dropped image upload failed:", err);
      alert(`Image upload failed: ${err.message}`);
    } finally {
      setImageUploading(false);
      setImageProgress(0);
    }
  };

  // Image studio outputs live in its own saved history; read them directly so a
  // generated image can be used as a reference without downloading and re-uploading.
  const openImagePicker = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("hg_image_studio_persistent") || "{}");
      setImageStudioOutputs((saved.localHistory || []).filter((e) => e && e.url).slice(0, 24));
    } catch {
      setImageStudioOutputs([]);
    }
    setImagePickerOpen((open) => !open);
  };

  const pickImageStudioOutput = (url) => {
    const limit = imageMode ? getMaxImagesForI2VModel(selectedModel) : 1;
    setUploadedImageUrls((prev) => {
      const next = limit === 1 ? [url] : [...prev, url].slice(0, Math.max(1, limit));
      setUploadedImageUrl(next[0] || null);
      return next;
    });
    setUploadedVideoUrl(null);
    setUploadedVideoName(null);
    setV2vMode(false);
    applyImageUploadModeSwitch();
    setPromptDisabled(false);
    setImagePickerOpen(false);
  };

  const processDroppedVideo = async (file) => {
    if (file.size > 50 * 1024 * 1024) {
      alert("Video exceeds 50MB limit.");
      return;
    }
    setVideoUploading(true);
    setVideoProgress(0);
    try {
      const url = await uploadFile(apiKey, file, (pct) => {
        setVideoProgress(pct);
      });
      setUploadedVideoUrl(url);
      setUploadedVideoName(file.name);
      if (imageMode) {
        setUploadedImageUrl(null);
        setImageMode(false);
      }
      setV2vMode(true);
      const firstV2V = v2vModels[0];
      if (firstV2V) {
        setSelectedModel(firstV2V.id);
        setSelectedModelName(firstV2V.name);
        applyControlsForModel(firstV2V.id, false, true);
        setPromptDisabled(!firstV2V.hasPrompt);
      }
    } catch (err) {
      alert(`Video upload failed: ${err.message}`);
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
    }
  };

  // ── Handle Dropped Files ────────────────────────────────────────────────
  useEffect(() => {
    if (droppedFiles && droppedFiles.length > 0) {
      const imageFiles = droppedFiles.filter(f => f.type.startsWith('image/'));
      const videoFiles = droppedFiles.filter(f => f.type.startsWith('video/'));
      
      if (videoFiles.length > 0) {
        processDroppedVideo(videoFiles[0]);
      } else if (imageFiles.length > 0) {
        processDroppedImage(imageFiles[0]);
      }
      onFilesHandled?.();
    }
  }, [droppedFiles, onFilesHandled, processDroppedImage, processDroppedVideo]);

  // Initialise controls for default model on mount
  useEffect(() => {
    if (hasRestored.current) return;
    applyControlsForModel(defaultModel.id, false, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── close dropdown on outside click ─────────────────────────────────────
  useEffect(() => {
    if (!openDropdown) return;
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, [openDropdown]);

  // ── @ character picker ───────────────────────────────────────────────────
  const [atQuery, setAtQuery] = useState(null);
  const [atChars, setAtChars] = useState([]);
  const atMatches = atQuery === null
    ? []
    : atChars.filter((c) => (c.name || "").toLowerCase().includes(atQuery.toLowerCase()));

  const pickCharacter = (entry) => {
    setPrompt((prev) => prev.replace(/@[\w-]*$/, `${entry.tag} `));
    setAtQuery(null);
    textareaRef.current?.focus();
  };

  // ── textarea auto-resize ──────────────────────────────────────────────────
  const characters = loadLibrary();

  const handlePromptInput = (e) => {
    const next = restoreTags(e.target.value, characters);
    setPrompt(next);
    // match on the stored text, so the @ menu closes once a full name has become a tag
    const at = next.match(/@([\w-]*)$/);
    if (at) {
      setAtQuery(at[1]);
      setAtChars(loadLibrary());
    } else {
      setAtQuery(null);
    }
    const el = e.target;
    el.style.height = "auto";
    const maxH = window.innerWidth < 768 ? 150 : 250;
    el.style.height = Math.min(el.scrollHeight, maxH) + "px";
  };

  // ── image upload ─────────────────────────────────────────────────────────
  const maxRefImages = imageMode
    ? getMaxImagesForI2VModel(selectedModel)
    : 1;
  const currentI2V = imageMode ? getI2VModelById(selectedModel) : null;
  const isOmniOrMultiRef =
    !!currentI2V &&
    (currentI2V.supportsCharacterTags ||
      currentI2V.imageField === "images_list" ||
      maxRefImages > 1);
  const isCharacterSheetModel = !!currentI2V?.isCharacterSheet;
  const isCharacterTrainModel = !!currentI2V?.isCharacterTrain;

  const insertPromptTag = useCallback((tag) => {
    setPrompt((prev) => {
      const t = prev.trim();
      if (!t) return `${tag} `;
      if (t.includes(tag)) return prev;
      return `${tag} ${t}`;
    });
  }, []);

  const syncPrimaryImage = useCallback((urls) => {
    setUploadedImageUrls(urls);
    setUploadedImageUrl(urls[0] || null);
  }, []);

  const handleImageFileChange = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    if (files.some((f) => f.size > 10 * 1024 * 1024)) {
      alert("Image exceeds 10MB limit.");
      return;
    }
    setImageUploading(true);
    setImageProgress(0);

    try {
      const limit = Math.max(1, maxRefImages);
      const room = Math.max(0, limit - uploadedImageUrls.length);
      const toUpload = files.slice(0, room || (limit === 1 ? 1 : 0));
      if (!toUpload.length) {
        alert(`Max ${limit} reference image${limit === 1 ? "" : "s"} for this model.`);
        return;
      }
      const uploaded = [];
      for (let i = 0; i < toUpload.length; i++) {
        const url = await uploadFile(apiKey, toUpload[i], (pct) => {
          setImageProgress(
            Math.round(((i + pct / 100) / toUpload.length) * 100),
          );
        });
        uploaded.push(url);
      }

      const next =
        limit === 1
          ? uploaded.slice(0, 1)
          : [...uploadedImageUrls, ...uploaded].slice(0, limit);
      syncPrimaryImage(next);

      if (isMotionControlSelection(selectedModel, v2vMode)) {
        setPromptDisabled(false);
      } else {
        setUploadedVideoUrl(null);
        setUploadedVideoName(null);
        setV2vMode(false);

        applyImageUploadModeSwitch();
        setPromptDisabled(false);
      }
    } catch (err) {
      console.error("[VideoStudio] Image upload failed:", err);
      alert(`Image upload failed: ${err.message}`);
    } finally {
      setImageUploading(false);
      setImageProgress(0);
      if (imageFileInputRef.current) imageFileInputRef.current.value = "";
    }
  };

  const clearImageUpload = () => {
    syncPrimaryImage([]);
    setUploadedEndImageUrl(null);
    if (isMotionControlSelection(selectedModel, v2vMode)) return;
    setImageMode(false);
    const first = t2vModels[0];
    setSelectedModel(first.id);
    setSelectedModelName(first.name);
    applyControlsForModel(first.id, false, false);
    setPromptDisabled(false);
  };

  // ── end-frame upload (FLF i2v models) ──────────────────────────────────────
  const handleEndImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("Image exceeds 10MB limit.");
      return;
    }
    setEndImageUploading(true);
    setEndImageProgress(0);
    try {
      const url = await uploadFile(apiKey, file, (pct) => {
        setEndImageProgress(pct);
      });
      setUploadedEndImageUrl(url);
    } catch (err) {
      alert(`End frame upload failed: ${err.message}`);
    } finally {
      setEndImageUploading(false);
      setEndImageProgress(0);
      if (endImageFileInputRef.current) endImageFileInputRef.current.value = "";
    }
  };

  const clearEndImage = () => setUploadedEndImageUrl(null);

  // ── video upload ─────────────────────────────────────────────────────────
  const handleVideoFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      alert("Video exceeds 50MB limit.");
      return;
    }
    setVideoUploading(true);
    setVideoProgress(0);
    try {
      const url = await uploadFile(apiKey, file, (pct) => {
        setVideoProgress(pct);
      });
      setUploadedVideoUrl(url);
      setUploadedVideoName(file.name);

      if (isMotionControlSelection(selectedModel, v2vMode)) {
        // Already in motion-control mode — keep model and image, allow prompt
        setPromptDisabled(false);
      } else {
        // Default v2v flow — pick first remaining model, keep prompt if the model uses one
        if (imageMode) {
          setUploadedImageUrl(null);
          setImageMode(false);
        }
        setV2vMode(true);
        const firstV2V = v2vModels[0];
        if (firstV2V) {
          setSelectedModel(firstV2V.id);
          setSelectedModelName(firstV2V.name);
          applyControlsForModel(firstV2V.id, false, true);
          setPromptDisabled(!firstV2V.hasPrompt);
        }
      }
    } catch (err) {
      console.error("[VideoStudio] Video upload failed:", err);
      alert(`Video upload failed: ${err.message}`);
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
      if (videoFileInputRef.current) videoFileInputRef.current.value = "";
    }
  };

  const clearVideoUpload = () => {
    setUploadedVideoUrl(null);
    setUploadedVideoName(null);
    setV2vMode(false);
    const first = t2vModels[0];
    setSelectedModel(first.id);
    setSelectedModelName(first.name);
    applyControlsForModel(first.id, false, false);
    setPromptDisabled(false);
  };

  // ── model selection from dropdown ─────────────────────────────────────────
  const handleModelSelect = useCallback(
    (m, isV2V) => {
      if (isV2V) {
        setV2vMode(true);
        setImageMode(false);
        const isMC = !!m.imageField;
        if (!isMC) {
          setUploadedImageUrl(null);
          setUploadedImagePreview(null);
        }
        setSelectedModel(m.id);
        setSelectedModelName(m.name);
        setSelectedModelEndpoint(m.endpoint || m.id);
        applyControlsForModel(m.id, false, true);
        if (isMC) {
          // Motion-control: prompt is editable, video+image are needed
          setPromptDisabled(false);
        } else {
          setPrompt("");
          setPromptDisabled(true);
        }
      } else {
        if (v2vMode) {
          setV2vMode(false);
          setUploadedVideoUrl(null);
          setUploadedVideoName(null);
          setPromptDisabled(false);
        }
        const nextImageMode = isLiveI2vModel(m)
          ? true
          : isLiveT2vModel(m)
            ? false
            : imageMode;
        if (isLiveI2vModel(m)) {
          setImageMode(true);
        } else if (isLiveT2vModel(m)) {
          setImageMode(false);
        }
        setSelectedModel(m.id);
        setSelectedModelName(m.name);
        setSelectedModelEndpoint(
          resolveModelEndpoint(m.id, { imageMode: nextImageMode, liveModel: m }),
        );
        applyControlsForModel(m.id, nextImageMode, false);
      }
    },
    [v2vMode, imageMode, applyControlsForModel],
  );

  // ── add to local history ──────────────────────────────────────────────────
  const addToLocalHistory = useCallback((entry) => {
    setLocalHistory((prev) => [entry, ...prev].slice(0, 30));
    setActiveHistoryIdx(0);
  }, []);

  const removeFromHistory = useCallback(
    (entry, idx) => {
      if (historyItems) return;
      if (!window.confirm("Remove this clip from your gallery?")) return;
      void deleteGenerationRecord(entry.dbGenerationId);
      setLocalHistory((prev) => removeHistoryEntry(prev, entry, idx));
      if (fullscreenUrl === entry.url) setFullscreenUrl(null);
      if (canvasUrl === entry.url) {
        setCanvasUrl(null);
        setShowCanvas(false);
      }
      if (lastGenerationId === entry.id) setLastGenerationId(null);
    },
    [historyItems, fullscreenUrl, canvasUrl, lastGenerationId],
  );

  // ── show result in canvas ─────────────────────────────────────────────────
  const showVideoInCanvas = useCallback((url, model) => {
    setCanvasUrl(url);
    setCanvasModel(model);
    setShowCanvas(true);
  }, []);

  // ── generate ──────────────────────────────────────────────────────────────
  const handleGenerate = useCallback(async () => {
    const currentModel = getCurrentModel();
    const isExtendMode = currentModel?.requiresRequestId;
    const trimmedPrompt = prompt.trim();

    if (v2vMode) {
      if (!uploadedVideoUrl) {
        alert("Please upload a video first.");
        return;
      }
      if (currentModel?.imageField && !uploadedImageUrl) {
        alert("Please upload a reference image for motion control.");
        return;
      }
      if (currentModel?.promptRequired && !trimmedPrompt) {
        alert("Please describe the motion you want.");
        return;
      }
    } else if (isExtendMode) {
      if (!lastGenerationId) {
        alert(
          "No Seedance 2.0 generation found to extend. Generate a video first.",
        );
        return;
      }
    } else if (imageMode) {
      if (!uploadedImageUrls.length && !uploadedImageUrl) {
        alert(
          isCharacterTrainModel
            ? "Upload a portrait to train a character."
            : isCharacterSheetModel
              ? "Upload 1–3 reference photos for the character sheet."
              : "Please upload a start frame / reference image first.",
        );
        return;
      }
      if (!isI2vModelId(selectedModel)) {
        alert("Please select an image-to-video model from the model picker.");
        return;
      }
      if (
        isPremiumI2vModel(selectedModel) &&
        !window.confirm(
          `${selectedModelName} is a premium model and can cost $1+ per clip. Continue with this model?`,
        )
      ) {
        return;
      }
    } else {
      if (!trimmedPrompt) {
        alert("Please enter a prompt to generate a video.");
        return;
      }
    }

    setGenerating(true);
    setGenerateError(null);

    let hadError = false;

    try {
      let res;

      if (v2vMode) {
        // V2V: dedicated processV2V handles single-input tools
        // remover) and motion-control models (which take video + image + prompt)
        const v2vParams = {
          model: selectedModel,
          video_url: uploadedVideoUrl,
        };
        if (currentModel?.imageField && uploadedImageUrl) {
          v2vParams.image_url = uploadedImageUrl;
        }
        if (currentModel?.hasPrompt && trimmedPrompt) {
          v2vParams.prompt = trimmedPrompt;
        }
        res = await processV2V(apiKey, v2vParams);
        if (!res?.url) throw new Error("No video URL returned by API");

        const genId =
          res.generationId || res.naga?.generationId || res.id || Date.now().toString();
        setLastGenerationId(null);
        setLastGenerationModel(null);
        const entry = {
          id: genId,
          requestId: res.request_id || null,
          url: res.url,
          prompt: currentModel?.hasPrompt ? trimmedPrompt : "",
          model: selectedModel,
          timestamp: new Date().toISOString(),
        };
        addToLocalHistory(entry);
        showVideoInCanvas(res.url, selectedModel);
        if (onGenerationComplete)
          onGenerationComplete({
            url: res.url,
            model: selectedModel,
            prompt: currentModel?.hasPrompt ? trimmedPrompt : "",
            type: "video",
          });
      } else if (imageMode) {
        const refs =
          uploadedImageUrls.length > 0
            ? uploadedImageUrls
            : uploadedImageUrl
              ? [uploadedImageUrl]
              : [];

        // Character sheet / train are MuAPI face-training endpoints, not clip generation
        if (isCharacterSheetModel) {
          const resSheet = await createCharacterSheet(apiKey, {
            prompt: trimmedPrompt || "character sheet, neutral pose",
            images_list: refs.slice(0, 3),
          });
          const sheetId = resSheet.request_id || resSheet.id;
          if (!sheetId) throw new Error("No character sheet id returned");
          const tag = `@character:${sheetId}`;
          const characterName = rememberCharacter("sheet", sheetId, tag);
          insertPromptTag(tag);
          alert(
            `Character sheet ready. Added @${characterName} to your prompt — pick an Omni Reference model to generate video.`,
          );
          setGenerating(false);
          return;
        }
        if (isCharacterTrainModel) {
          const resTrain = await trainOmniCharacter(apiKey, {
            image_url: refs[0],
            character_name: trimmedPrompt || "Character",
          });
          const charId =
            resTrain.character_id || resTrain.request_id || resTrain.id;
          if (!charId) throw new Error("No trained character id returned");
          const tag = `@omni-character:${charId}`;
          const characterName = rememberCharacter("trained", charId, tag);
          insertPromptTag(tag);
          alert(
            `Character trained. Added @${characterName} to your prompt — pick an Omni Reference model to generate video.`,
          );
          setGenerating(false);
          return;
        }

        let finalPrompt = trimmedPrompt;
        if (
          currentI2V?.supportsCharacterTags &&
          refs.length > 0 &&
          !/@image\d/.test(finalPrompt) &&
          !/@character:/.test(finalPrompt) &&
          !/@omni-character:/.test(finalPrompt)
        ) {
          const tags = refs.map((_, i) => `@image${i + 1}`).join(" ");
          finalPrompt = `${tags} ${finalPrompt}`.trim();
        }

        const i2vParams = {
          model: selectedModel,
          endpoint:
            selectedModelEndpoint ||
            getI2VModelById(selectedModel)?.endpoint ||
            selectedModel,
          image_url: refs[0],
          images_list: refs,
        };
        if (finalPrompt) i2vParams.prompt = finalPrompt;
        i2vParams.aspect_ratio = selectedAr;
        const i2vModel = i2vModels.find((m) => m.id === selectedModel);
        if (uploadedEndImageUrl && i2vModel?.lastImageField) {
          i2vParams.last_image = uploadedEndImageUrl;
        }
        const durations = getDurationsForI2VModel(selectedModel);
        if (durations.length > 0) i2vParams.duration = selectedDuration;
        const resolutions = getResolutionsForI2VModel(selectedModel);
        if (resolutions.length > 0) i2vParams.resolution = selectedResolution;
        if (selectedQuality) i2vParams.quality = selectedQuality;
        if (selectedMode) i2vParams.mode = selectedMode;

        res = await generateI2V(apiKey, i2vParams);
        if (!res?.url) throw new Error("No video URL returned by API");

        const requestId = res.request_id || null;
        const genId =
          res.generationId || res.naga?.generationId || res.id || Date.now().toString();
        if (selectedModel === "seedance-v2.0-i2v") {
          setLastGenerationId(requestId || genId);
          setLastGenerationModel(selectedModel);
        } else {
          setLastGenerationId(null);
          setLastGenerationModel(null);
        }
        const entry = {
          id: genId,
          requestId,
          url: res.url,
          prompt: finalPrompt,
          model: selectedModel,
          aspect_ratio: selectedAr,
          duration: selectedDuration,
          timestamp: new Date().toISOString(),
        };
        addToLocalHistory(entry);
        showVideoInCanvas(res.url, selectedModel);
        if (onGenerationComplete)
          onGenerationComplete({
            url: res.url,
            model: selectedModel,
            prompt: finalPrompt,
            type: "video",
          });
      } else {
        // T2V (including extend mode)
        const params = {
          model: selectedModel,
          endpoint:
            selectedModelEndpoint ||
            t2vModels.find((m) => m.id === selectedModel)?.endpoint ||
            selectedModel,
        };
        if (trimmedPrompt) params.prompt = trimmedPrompt;

        if (isExtendMode) {
          params.request_id = lastGenerationId;
        } else {
          params.aspect_ratio = selectedAr;
        }

        const durations = getDurationsForModel(selectedModel);
        if (durations.length > 0) params.duration = selectedDuration;
        const resolutions = getResolutionsForVideoModel(selectedModel);
        if (resolutions.length > 0) params.resolution = selectedResolution;
        if (selectedQuality) params.quality = selectedQuality;
        if (selectedMode) params.mode = selectedMode;

        res = await generateVideo(apiKey, params);
        if (!res?.url) throw new Error("No video URL returned by API");

        const requestId = res.request_id || null;
        const genId =
          res.generationId || res.naga?.generationId || res.id || Date.now().toString();
        if (
          selectedModel === "seedance-v2.0-t2v" ||
          selectedModel === "seedance-v2.0-i2v"
        ) {
          setLastGenerationId(requestId || genId);
          setLastGenerationModel(selectedModel);
        } else {
          setLastGenerationId(null);
          setLastGenerationModel(null);
        }
        const entry = {
          id: genId,
          requestId,
          url: res.url,
          prompt: trimmedPrompt,
          model: selectedModel,
          aspect_ratio: selectedAr,
          duration: selectedDuration,
          timestamp: new Date().toISOString(),
        };
        addToLocalHistory(entry);
        showVideoInCanvas(res.url, selectedModel);
        if (onGenerationComplete)
          onGenerationComplete({
            url: res.url,
            model: selectedModel,
            prompt: trimmedPrompt,
            type: "video",
          });
      }
    } catch (e) {
      hadError = true;
      console.error("[VideoStudio]", e);
      setGenerateError(e.message?.slice(0, 80) || "Generation failed");
      setTimeout(() => setGenerateError(null), 4000);
    } finally {
      setGenerating(false);
    }
  }, [
    apiKey,
    prompt,
    v2vMode,
    imageMode,
    selectedModel,
    selectedModelName,
    selectedModelEndpoint,
    selectedAr,
    selectedDuration,
    selectedResolution,
    selectedQuality,
    selectedMode,
    uploadedImageUrl,
    uploadedImageUrls,
    uploadedEndImageUrl,
    uploadedVideoUrl,
    lastGenerationId,
    getCurrentModel,
    addToLocalHistory,
    showVideoInCanvas,
    onGenerationComplete,
    isCharacterSheetModel,
    isCharacterTrainModel,
    currentI2V,
    insertPromptTag,
  ]);

  // ── reset to prompt bar ───────────────────────────────────────────────────
  const resetToPromptBar = useCallback(() => {
    setShowCanvas(false);
  }, []);

  const handleNewPrompt = useCallback(() => {
    resetToPromptBar();
    setPrompt("");
    syncPrimaryImage([]);
    setImageMode(false);
    setUploadedVideoUrl(null);
    setUploadedVideoName(null);
    setV2vMode(false);
    const first = t2vModels[0];
    setSelectedModel(first.id);
    setSelectedModelName(first.name);
    applyControlsForModel(first.id, false, false);
    setPromptDisabled(false);
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, [resetToPromptBar, applyControlsForModel]);

  const handleExtend = useCallback(() => {
    if (!lastGenerationId) return;
    resetToPromptBar();
    setPrompt("");
    setUploadedImageUrl(null);
    setUploadedImagePreview(null);
    setImageMode(false);
    setSelectedModel("seedance-v2.0-extend");
    setSelectedModelName("Seedance 2.0 Extend");
    applyControlsForModel("seedance-v2.0-extend", false, false);
    setPromptDisabled(false);
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, [lastGenerationId, resetToPromptBar, applyControlsForModel]);

  // ── derived UI values ────────────────────────────────────────────────────
  const isSeedance2Canvas =
    canvasModel === "seedance-v2.0-t2v" || canvasModel === "seedance-v2.0-i2v";
  const currentModelObj = getCurrentModel();
  const isExtendMode = currentModelObj?.requiresRequestId;

  const promptPlaceholder = v2vMode
    ? currentModelObj?.imageField
      ? currentModelObj?.promptRequired
        ? "Describe the motion"
        : "Describe the motion (optional)"
      : "Describe the edit (optional)"
    : imageMode
      ? "Describe the motion or effect (optional)"
      : isExtendMode
        ? "Optional: describe how to continue the video..."
        : "Describe the video you want to create";

  const toggleDropdown = (type) => (e) => {
    e.stopPropagation();
    setOpenDropdown((prev) => (prev === type ? null : type));
  };

  const toggleFilmCraftSelect = useCallback((id) => {
    if (!isGenerationUuid(id)) return;
    setFilmCraftSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const createFilmCraftProject = useCallback(async () => {
    const generationIds = [...filmCraftSelected];
    if (!generationIds.length) return;
    setFilmCraftBusy(true);
    setFilmCraftError("");
    try {
      const res = await fetch("/api/editor/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ generationIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the editor project");
      const projectId = data.project?.id;
      if (projectId) {
        window.location.href = `/editor/${projectId}`;
        return;
      }
      throw new Error("No project id returned");
    } catch (err) {
      setFilmCraftError(err.message || "Could not open Naga Film Editor");
    } finally {
      setFilmCraftBusy(false);
    }
  }, [filmCraftSelected]);

  const createMotionProject = useCallback(async () => {
    const generationIds = [...filmCraftSelected];
    if (!generationIds.length) return;
    setMotionBusy(true);
    setMotionError("");
    try {
      const res = await fetch("/api/motion/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ generationIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create Motion project");
      const projectId = data.project?.id;
      if (projectId) {
        window.location.href = `/motion/${projectId}`;
        return;
      }
      throw new Error("No project id returned");
    } catch (err) {
      setMotionError(err.message || "Motion & VFX handoff failed");
    } finally {
      setMotionBusy(false);
    }
  }, [filmCraftSelected]);

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className="w-full h-full flex flex-col items-center justify-center bg-app-bg relative overflow-hidden lg:flex-row lg:items-stretch lg:justify-start"
    >
      {/* ── CENTRAL GALLERY AREA ── */}
      <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto overflow-y-auto custom-scrollbar pb-4 px-2 lg:order-2 lg:max-w-none lg:pb-8 lg:px-6 lg:pt-3">
        {(filmCraftEnabled || motionEnabled) && (filmCraftError || motionError) && (
          <p className="mt-4 text-center text-sm text-red-400">
            {filmCraftError || motionError}
          </p>
        )}
        <GalleryKeepBar entries={history} selectedIds={filmCraftSelected} kind="video" />
        {history.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full pt-8 animate-fade-in-up">
            {history.map((entry, idx) => {
              const isSeedance2 = entry.model === "seedance-v2.0-t2v" || entry.model === "seedance-v2.0-i2v";
              const canSelect = handoffSelectEnabled && isGenerationUuid(entry.id);
              const selected = canSelect && filmCraftSelected.has(entry.id);
              return (
                <div
                  key={entry.id || idx}
                  className={`relative group rounded-lg overflow-hidden border bg-[#0a0a0a] shadow-xl transition-all duration-300 flex flex-col ${
                    selected
                      ? "border-accent ring-1 ring-accent/40"
                      : "border-white/10 hover:border-accent/50"
                  }`}
                >
                  <video
                    // start past the first frame: many clips fade in from black
                    src={`${entry.url}#t=0.5`}
                    preload="metadata"
                    className="w-full aspect-video object-cover bg-black/40 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setFullscreenUrl(entry.url)}
                    controls={false}
                    loop
                    muted
                    playsInline
                    onMouseOver={(e) => e.target.play()}
                    onMouseOut={(e) => {
                      e.target.pause();
                      e.target.currentTime = 0.5;
                    }}
                  />
                  <AiGeneratedMark className="absolute top-2 left-2 z-10" />
                  {canSelect && (
                    <label
                      className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-xl bg-black/70 px-2 py-1 text-[11px] text-white/80 backdrop-blur-md border border-white/10 cursor-pointer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleFilmCraftSelect(entry.id)}
                        className="accent-[var(--primary,#bef264)]"
                      />
                      Select
                    </label>
                  )}
                  
                  {/* Overlay actions */}
                  <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      title="Fullscreen"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFullscreenUrl(entry.url);
                      }}
                      className="p-2 bg-black/60 backdrop-blur-md rounded-xl text-white hover:bg-accent hover:text-black transition-all border border-white/10"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" y1="3" x2="14" y2="10" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                    </button>
                    <DownloadMenu kind="video" url={entry.url} filename={`naga-films-${entry.id || idx}`} />
                    {isSeedance2 && (
                      <button
                        type="button"
                        title="Extend this video using Seedance 2.0 Extend"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLastGenerationId(entry.id);
                          handleExtend();
                        }}
                        className="p-2 bg-black/60 backdrop-blur-md rounded-xl text-white hover:bg-accent hover:text-black transition-all border border-white/10"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </button>
                    )}
                    {!historyItems && (
                      <GalleryDeleteButton
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromHistory(entry, idx);
                        }}
                      />
                    )}
                  </div>

                  {/* Prompt & Details */}
                  <div className="p-3 bg-black/80 backdrop-blur-sm border-t border-white/5 flex-1 flex flex-col justify-between gap-2">
                    <p className="text-white/70 text-xs line-clamp-3 leading-relaxed" title={readablePrompt(entry.prompt, characters)}>
                      {readablePrompt(entry.prompt, characters) || "No prompt provided"}
                    </p>
                    <div className="flex items-center justify-between mt-1 flex-wrap gap-1">
                      <span className="text-[10px] font-bold text-accent px-2 py-0.5 bg-accent/10 rounded border border-accent/20 leading-snug">
                        {modelLabel(entry.model, [...t2vModels, ...i2vModels, ...v2vModels])}
                      </span>
                      <div className="flex gap-2">
                        {entry.resolution && (
                          <span className="text-[10px] text-white/40">{entry.resolution}</span>
                        )}
                        {entry.duration && (
                          <span className="text-[10px] text-white/40">{entry.duration}s</span>
                        )}
                        {getGenerationCharge(entry.id) != null && (
                          <span className="text-[10px] font-semibold text-[#bef264]/80" title="Credits charged for this generation">
                            {getGenerationCharge(entry.id).toLocaleString()} cr
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <StudioEmptyState
            docked
            label="Video studio"
            title="Make a video in three steps"
            subtitle="From a prompt or a reference image to a finished clip."
            steps={[
              ["Pick a model", "Choose a model and, optionally, add a reference image."],
              ["Describe the shot", "Write the scene, then set length, ratio and resolution."],
              ["Generate and keep", "Download the best take, or tweak the prompt and run again."],
            ]}
            ideas={[
              "Slow crane shot through neon rain, 35mm",
              "A ship captain turns toward the camera, soft window light",
              "Brushed gold bracelet rotating on black slate",
            ]}
            showcase={SHOWCASE_CLIPS}
            onPickIdea={(idea) => {
              setPrompt(idea);
              textareaRef.current?.focus();
            }}
          />
        )}
      </div>

      {handoffSelectEnabled && filmCraftSelected.size > 0 && (
        <div className="absolute top-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-accent/30 bg-black/85 px-4 py-2 shadow-xl backdrop-blur-md">
          <span className="text-xs text-white/70">
            {filmCraftSelected.size} clip{filmCraftSelected.size === 1 ? "" : "s"} selected
          </span>
          {filmCraftEnabled && (
            <button
              type="button"
              disabled={filmCraftBusy}
              onClick={createFilmCraftProject}
              className="rounded-xl bg-accent px-4 py-1.5 text-xs font-bold text-black disabled:opacity-50"
            >
              {filmCraftBusy ? "Creating…" : "Edit in Naga Film Editor"}
            </button>
          )}
          {motionEnabled && (
            <button
              type="button"
              disabled={motionBusy}
              onClick={createMotionProject}
              className="rounded-xl border border-accent/50 bg-accent/15 px-4 py-1.5 text-xs font-bold text-accent disabled:opacity-50"
            >
              {motionBusy ? "Creating…" : "Open Motion & VFX"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setFilmCraftSelected(new Set())}
            className="text-[11px] text-white/40 hover:text-white/70"
          >
            Clear
          </button>
        </div>
      )}

      {/* ── BOTTOM PROMPT BAR ── */}
      <div className="relative shrink-0 my-3 lg:my-0 w-full max-w-[95%] z-40 animate-fade-in-up lg:static lg:order-1 lg:w-[400px] lg:max-w-none lg:shrink-0 lg:h-full lg:p-3 lg:pr-0" style={{ animationDelay: "0.2s" }}>
        <div className="w-full rounded-[1.75rem] border border-white/10 bg-[var(--bg-panel)]/90 p-4 flex flex-col gap-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl lg:h-full lg:justify-between">
          <StudioSpecStrip label="Video" items={[selectedModelName, selectedAr, selectedDuration ? `${selectedDuration}s` : null, selectedResolution]} />
          <div className="flex items-center gap-2 px-1 lg:flex-wrap lg:items-start">
            {/* Pick a generated image from Image studio */}
            <div className="relative flex items-center">
              <button
                type="button"
                title="Use an image you generated in Image Studio"
                onClick={openImagePicker}
                className="h-10 shrink-0 rounded-xl border border-white/[0.03] bg-white/5 px-3 text-[11px] font-semibold text-white/70 transition-all hover:bg-white/10 hover:border-accent/40"
              >
                From Image Studio
              </button>
              {imagePickerOpen && (
                <div className="absolute bottom-full left-0 z-50 mb-2 grid max-h-64 w-72 grid-cols-3 gap-1.5 overflow-auto rounded-2xl border border-white/10 bg-[var(--bg-panel)] p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
                  {imageStudioOutputs.length === 0 ? (
                    <p className="col-span-3 p-2 text-[11px] text-white/50">No Image Studio outputs in this browser yet.</p>
                  ) : (
                    imageStudioOutputs.map((entry, i) => (
                      <button
                        key={entry.id ?? entry.url ?? i}
                        type="button"
                        title={entry.prompt || "Generated image"}
                        onClick={() => pickImageStudioOutput(entry.url)}
                        className="aspect-square overflow-hidden rounded-lg border border-white/10 hover:border-accent/60"
                      >
                        <img src={entry.url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            {/* Image upload button */}
            <div className="relative flex items-center gap-1.5">
              <input
                ref={imageFileInputRef}
                type="file"
                accept="image/*"
                multiple={maxRefImages > 1}
                className="hidden"
                onChange={handleImageFileChange}
              />
              <button
                type="button"
                title={
                  uploadedImageUrls.length
                    ? maxRefImages > 1
                      ? `${uploadedImageUrls.length}/${maxRefImages} refs — click to clear`
                      : "Clear image"
                    : maxRefImages > 1
                      ? `Upload up to ${maxRefImages} reference images`
                      : "Upload image for Image-to-Video"
                }
                onClick={() =>
                  uploadedImageUrls.length
                    ? clearImageUpload()
                    : imageFileInputRef.current?.click()
                }
                className={`w-10 h-10 shrink-0 rounded-xl border transition-all flex items-center justify-center relative overflow-hidden ${uploadedImageUrls.length ? "border-accent/60 bg-accent/5" : "bg-white/5 border-white/[0.03] hover:bg-white/10 hover:border-accent/40"} group`}
              >
                {imageUploading ? (
                  <div className="flex flex-col items-center justify-center w-full h-full absolute inset-0 bg-black/80 z-20 backdrop-blur-[2px]">
                    <svg className="w-8 h-8 -rotate-90">
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        className="text-white/10"
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        strokeDasharray={88}
                        strokeDashoffset={88 - (88 * imageProgress) / 100}
                        className="text-accent transition-all duration-300"
                      />
                    </svg>
                    <span className="absolute text-[9px] font-black text-accent leading-none">
                      {imageProgress}%
                    </span>
                  </div>
                ) : null}

                {uploadedImageUrl ? (
                  <img
                    src={uploadedImageUrl}
                    alt=""
                    className={`w-full h-full object-cover rounded-full ${imageUploading ? "opacity-40 blur-[2px]" : "opacity-100"}`}
                  />
                ) : (
                  !imageUploading && (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-white/40 group-hover:text-accent transition-colors"
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  )
                )}
                {uploadedImageUrls.length > 1 && (
                  <span className="absolute -bottom-1 -right-1 z-30 rounded-full bg-accent px-1.5 text-[9px] font-black text-black">
                    {uploadedImageUrls.length}
                  </span>
                )}
              </button>
              {isOmniOrMultiRef &&
                uploadedImageUrls.length > 0 &&
                uploadedImageUrls.length < maxRefImages && (
                  <button
                    type="button"
                    title="Add another reference"
                    onClick={() => imageFileInputRef.current?.click()}
                    className="h-8 w-8 shrink-0 rounded-xl border border-dashed border-white/20 text-white/40 text-sm hover:border-accent/50 hover:text-accent"
                  >
                    +
                  </button>
                )}
              <CharacterLibrary apiKey={apiKey} onInsertTag={insertPromptTag} />
            </div>

            {/* End-frame upload button (FLF i2v models only) */}
            {imageMode && i2vModels.find((m) => m.id === selectedModel)?.lastImageField && (
              <div className="relative">
                <input
                  ref={endImageFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleEndImageFileChange}
                />
                <button
                  type="button"
                  title={uploadedEndImageUrl ? "Clear end frame" : "Upload end frame (optional)"}
                  onClick={() =>
                    uploadedEndImageUrl
                      ? clearEndImage()
                      : endImageFileInputRef.current?.click()
                  }
                  className={`w-10 h-10 shrink-0 rounded-xl border transition-all flex items-center justify-center relative overflow-hidden ${uploadedEndImageUrl ? "border-accent/60 bg-accent/5" : "bg-white/5 border-white/[0.03] hover:bg-white/10 hover:border-accent/40"} group`}
                >
                  {endImageUploading ? (
                    <div className="flex flex-col items-center justify-center w-full h-full absolute inset-0 bg-black/80 z-20 backdrop-blur-[2px]">
                      <svg className="w-8 h-8 -rotate-90">
                        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-white/10" />
                        <circle
                          cx="16"
                          cy="16"
                          r="14"
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="transparent"
                          strokeDasharray={88}
                          strokeDashoffset={88 - (88 * endImageProgress) / 100}
                          className="text-accent transition-all duration-300"
                        />
                      </svg>
                      <span className="absolute text-[9px] font-black text-accent leading-none">
                        {endImageProgress}%
                      </span>
                    </div>
                  ) : null}

                  {uploadedEndImageUrl ? (
                    <img
                      src={uploadedEndImageUrl}
                      alt=""
                      className={`w-full h-full object-cover rounded-full ${endImageUploading ? "opacity-40 blur-[2px]" : "opacity-100"}`}
                    />
                  ) : (
                    !endImageUploading && (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/40 group-hover:text-accent transition-colors">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    )
                  )}
                  <span className="absolute top-0.5 left-0.5 px-1 h-3.5 bg-black/60 rounded-xl text-[7px] font-black text-accent leading-none flex items-center justify-center pointer-events-none">
                    END
                  </span>
                </button>
              </div>
            )}

            {/* Video upload button */}
            <div className="relative">
              <input
                ref={videoFileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleVideoFileChange}
              />
              <button
                type="button"
                title={
                  uploadedVideoUrl
                    ? `${uploadedVideoName} — click to clear`
                    : "Upload a reference video"
                }
                onClick={() =>
                  uploadedVideoUrl
                    ? clearVideoUpload()
                    : videoFileInputRef.current?.click()
                }
                className={`w-10 h-10 shrink-0 rounded-xl border transition-all flex items-center justify-center relative overflow-hidden ${uploadedVideoUrl ? "border-accent/60 bg-white/5" : "bg-white/[0.03] border-white/[0.03] hover:bg-white/10 hover:border-accent/40"} group`}
              >
                {videoUploading ? (
                  <div className="flex flex-col items-center justify-center w-full h-full absolute inset-0 bg-black/80 z-20 backdrop-blur-[2px]">
                    <svg className="w-8 h-8 -rotate-90">
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        className="text-white/10"
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        strokeDasharray={88}
                        strokeDashoffset={88 - (88 * videoProgress) / 100}
                        className="text-accent transition-all duration-300"
                      />
                    </svg>
                    <span className="absolute text-[9px] font-black text-accent leading-none">
                      {videoProgress}%
                    </span>
                  </div>
                ) : uploadedVideoUrl ? (
                  <video
                    src={uploadedVideoUrl}
                    className={`w-full h-full object-cover rounded-full ${videoUploading ? "opacity-40 blur-[2px]" : "opacity-100"}`}
                    muted
                  />
                ) : (
                  <VideoIconSvg className="text-white/40 group-hover:text-accent transition-colors" />
                )}
              </button>
            </div>

            {/* Prompt textarea */}
            <div className="relative flex-1 flex flex-col gap-1 lg:order-last lg:basis-full lg:rounded-2xl lg:bg-white/[0.03] lg:p-3 lg:ring-1 lg:ring-white/5">
              {atQuery !== null && (
                <div className="absolute left-0 bottom-full mb-2 z-50 w-[min(92vw,20rem)] max-h-48 overflow-y-auto rounded-xl border border-white/10 bg-[#0a0a0a]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                  {atMatches.length > 0 ? (
                    atMatches.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseDown={(ev) => ev.preventDefault()}
                        onClick={() => pickCharacter(c)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-white/75 hover:bg-accent/10 hover:text-accent"
                      >
                        <span className="truncate font-semibold">{c.name || "Character"}</span>
                        <span className="shrink-0 text-[10px] text-white/35">{c.tag.startsWith("@omni") ? "Omni" : "Sheet"}</span>
                      </button>
                    ))
                  ) : (
                    <p className="px-2.5 py-2 text-[11px] text-white/40">
                      {atChars.length === 0
                        ? "No saved characters yet. Create one with the Characters button."
                        : "No character matches."}
                    </p>
                  )}
                </div>
              )}
              <textarea
                ref={textareaRef}
                value={showNames(prompt, characters)}
                onChange={handlePromptInput}
                placeholder={promptPlaceholder}
                disabled={promptDisabled}
                rows={1}
                className="w-full bg-transparent border-none text-white text-sm placeholder:text-white/50 focus:outline-none resize-none pt-1 leading-relaxed min-h-[40px] max-h-[150px] md:max-h-[250px] lg:min-h-[180px] lg:max-h-[40vh] overflow-y-auto custom-scrollbar disabled:opacity-40"
              />
            </div>
          </div>

          {/* Extend banner */}
          {isExtendMode && (
            <div className="flex items-center gap-2 px-3 py-1.5 mx-3 bg-accent/5 border border-accent/10 rounded-lg text-[10px] text-accent/80 font-medium tracking-tight">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
              <span>Extending previous Seedance 2.0 generation</span>
            </div>
          )}

          {/* Bottom row: controls + generate */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 relative lg:flex-col lg:items-stretch">
            <div className="flex items-center gap-2 relative flex-wrap pb-1 md:pb-0">
              {/* Model btn */}
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleDropdown("model")}
                  className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl transition-all border border-white/[0.03] group whitespace-nowrap"
                >
                  <div className="w-4 h-4 bg-[#bef264] rounded flex items-center justify-center shadow-lg shadow-[#bef264]/10">
                    <span className="text-[9px] font-bold text-black uppercase">
                      V
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-white/70 group-hover:text-[#bef264] transition-colors">
                    {selectedModelName}
                  </span>
                  <span className="text-[9px] font-mono text-white/25 hidden sm:inline">
                    {selectedModelEndpoint}
                  </span>
                  <svg
                    width="8"
                    height="8"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="opacity-20 group-hover:opacity-100 transition-opacity"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {openDropdown === "model" && (
                  <div
                    ref={dropdownRef}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-[calc(100%+12px)] left-0 z-50 bg-[#0a0a0a] rounded-[1.5rem] p-3 shadow-2xl border border-white/[0.05] w-[calc(100vw-3rem)] max-w-xs"
                  >
                    <LiveModelDropdown
                      category={imageMode ? "i2v" : "t2v"}
                      secondaryCategory={imageMode ? null : "v2v"}
                      secondaryLabel="Video Tools"
                      fallbackModels={imageMode ? i2vModels : t2vModels}
                      secondaryFallback={v2vModels}
                      selectedModel={selectedModel}
                      onSelect={(m) => {
                        const isV2V =
                          v2vModels.some((v) => v.id === m.id) ||
                          m.category === "Video to Video";
                        handleModelSelect(m, isV2V);
                      }}
                      onClose={() => setOpenDropdown(null)}
                      listTitle="Video models"
                    />
                  </div>
                )}
              </div>

              {/* Aspect ratio btn */}
              {showAr && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={toggleDropdown("ar")}
                    className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl transition-all border border-white/[0.03] group whitespace-nowrap"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-40 text-white"
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      />
                    </svg>
                    <span className="text-[11px] font-semibold text-white/70 group-hover:text-[#bef264] transition-colors">
                      {selectedAr}
                    </span>
                  </button>
                  {openDropdown === "ar" && (
                    <div
                      ref={dropdownRef}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-[calc(100%+12px)] left-0 z-50 bg-[#0a0a0a] rounded-lg p-3 shadow-2xl border border-white/[0.05] max-h-80 overflow-y-auto custom-scrollbar min-w-[160px]"
                    >
                      <div className="text-xs font-bold text-white/20 border-b border-white/[0.03] mb-2">
                        Aspect Ratio
                      </div>
                      <div className="flex flex-col gap-1">
                        {getCurrentAspectRatios(selectedModel).map((r) => (
                          <div
                            key={r}
                            className="flex items-center justify-between p-3 hover:bg-white/5 rounded cursor-pointer transition-all group/opt"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAr(r);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="text-[11px] font-semibold text-white/70 group-hover/opt:text-white transition-opacity">
                              {r}
                            </span>
                            {selectedAr === r && <CheckSvg />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Duration btn */}
              {showDuration && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={toggleDropdown("duration")}
                    className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl transition-all border border-white/[0.03] group whitespace-nowrap"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-40 text-white"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span className="text-xs font-semibold text-white/70 group-hover:text-[#bef264] transition-colors">
                      {selectedDuration}s
                    </span>
                  </button>
                  {openDropdown === "duration" && (
                    <div
                      ref={dropdownRef}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-[calc(100%+12px)] left-0 z-50 bg-[#0a0a0a] rounded-xl p-3 shadow-2xl border border-white/10 min-w-[140px]"
                    >
                      <div className="text-xs font-bold text-white/20 border-b border-white/[0.03] mb-2">
                        Duration
                      </div>
                      <div className="flex flex-col gap-1">
                        {getCurrentDurations(selectedModel).map((d) => (
                          <div
                            key={d}
                            className="flex items-center justify-between p-2 hover:bg-white/5 rounded-xl cursor-pointer transition-all group/opt"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDuration(d);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="text-xs font-semibold text-white/70 group-hover/opt:text-white">
                              {d}s
                            </span>
                            {selectedDuration === d && <CheckSvg />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Resolution btn */}
              {showResolution && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={toggleDropdown("resolution")}
                    className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl transition-all border border-white/[0.03] group whitespace-nowrap"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-40 text-white"
                    >
                      <path d="M6 2L3 6v15a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z" />
                    </svg>
                    <span className="text-[11px] font-semibold text-white/70 group-hover:text-[#bef264] transition-colors">
                      {selectedResolution || "720p"}
                    </span>
                  </button>
                  {openDropdown === "resolution" && (
                    <div
                      ref={dropdownRef}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-[calc(100%+12px)] left-0 z-50 bg-[#0a0a0a] rounded-xl p-3 shadow-2xl border border-white/[0.05] min-w-[140px]"
                    >
                      <div className="text-xs font-bold text-white/20 border-b border-white/[0.03] mb-2">
                        Resolution
                      </div>
                      <div className="flex flex-col gap-1">
                        {getCurrentResolutions(selectedModel).map((r) => (
                          <div
                            key={r}
                            className="flex items-center justify-between p-3 hover:bg-white/5 rounded cursor-pointer transition-all group/opt"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedResolution(r);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="text-[11px] font-semibold text-white/70 group-hover/opt:text-white">
                              {r}
                            </span>
                            {selectedResolution === r && <CheckSvg />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Generate button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="group bg-[#bef264] text-black pl-5 pr-1.5 py-1.5 rounded-xl font-semibold text-sm hover:bg-[#d9f99d] active:scale-[0.98] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] flex items-center justify-center gap-3 w-full sm:w-auto lg:w-full shadow-[0_10px_30px_-10px_rgba(190,242,100,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <span className="animate-spin inline-block text-black">◌</span>
                  <span className="pr-3">Generating…</span>
                </>
              ) : generateError ? (
                <span className="pr-3">{`Error: ${generateError}`}</span>
              ) : (
                <>
                  <span>Generate</span>
                  {(exactCost != null || selectedCost) && (
                    <span className="rounded-full bg-black/10 px-2.5 py-1 text-xs font-semibold tabular-nums">
                      {exactCost != null ? `${exactCost} cr` : selectedCost}
                    </span>
                  )}
                  <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-xl bg-black/10 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105" aria-hidden>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── FULLSCREEN VIDEO MODAL ── */}
      {fullscreenUrl && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm animate-fade-in"
          onClick={() => setFullscreenUrl(null)}
        >
          <button
            type="button"
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors border border-white/10"
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenUrl(null);
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <video 
            src={fullscreenUrl} 
            controls 
            autoPlay 
            loop 
            className="max-w-[95vw] max-h-[95vh] rounded-2xl shadow-2xl object-contain animate-scale-up" 
            onClick={(e) => e.stopPropagation()}
          />
          <AiFullscreenCaption />
        </div>
      )}
    </div>
  );
}
