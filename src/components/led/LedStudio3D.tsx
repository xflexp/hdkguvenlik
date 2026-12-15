"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PitchSpec, PITCH_OPTIONS } from "./led-types";
import { 
  Maximize2, 
  RotateCcw, 
  Eye, 
  Layers, 
  Tv, 
  Grid3X3, 
  Sliders, 
  Sparkles, 
  ZoomIn, 
  Camera, 
  Sun, 
  Settings2,
  CheckCircle2,
  Building2,
  Warehouse,
  Flame
} from "lucide-react";

interface LedStudio3DProps {
  widthMeters: number;
  heightMeters: number;
  pitch: PitchSpec;
  cabinetType?: "diecast" | "sheetmetal";
  environment: "showroom" | "indoor" | "outdoor";
  showCabinetsGrid?: boolean;
  contentMode: "commercial" | "cyber" | "nature" | "grid" | "custom" | "user_image";
  customText?: string;
  userImageUrl?: string | null;
  onCameraChange?: (mode: string) => void;
}

export default function LedStudio3D({
  widthMeters,
  heightMeters,
  pitch,
  cabinetType = "diecast",
  environment,
  showCabinetsGrid = true,
  contentMode,
  customText = "HDK LED EKRAN AMASYA",
  userImageUrl,
}: LedStudio3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js Referansları
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const screenMeshRef = useRef<THREE.Mesh | null>(null);
  const screenGroupRef = useRef<THREE.Group | null>(null);
  const envGroupRef = useRef<THREE.Group | null>(null);
  const dimensionGroupRef = useRef<THREE.Group | null>(null);
  const glowLightRef = useRef<THREE.PointLight | null>(null);

  // Dynamic Texture Canvas Referansı
  const dynamicTextureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const userImgRef = useRef<HTMLImageElement | null>(null);

  // Müşterinin yüklediği görseli önbellekle
  useEffect(() => {
    if (userImageUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        userImgRef.current = img;
      };
      img.src = userImageUrl;
    } else {
      userImgRef.current = null;
    }
  }, [userImageUrl]);

  const [activeCamPreset, setActiveCamPreset] = useState<"front" | "perspective" | "back" | "macro">("perspective");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  // 1. DYNAMIC SCREEN CONTENT TEXTURE RENDERER
  const initTextureCanvas = useCallback(() => {
    if (!dynamicTextureCanvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      dynamicTextureCanvasRef.current = c;
      const texture = new THREE.CanvasTexture(c);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      textureRef.current = texture;
    }
  }, []);

  const drawScreenContent = useCallback((time: number) => {
    const canvas = dynamicTextureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Modül ve Kabin Izgara Hesapları
    const cabCols = Math.max(1, Math.round(widthMeters / 0.5));
    const cabRows = Math.max(1, Math.round(heightMeters / 0.5));

    if (contentMode === "cyber") {
      // Neon Cyberpunk Visual
      const grad = ctx.createLinearGradient(0, 0, w, h);
      const hueShift = (time * 40) % 360;
      grad.addColorStop(0, `hsl(${hueShift}, 90%, 15%)`);
      grad.addColorStop(0.5, `hsl(${(hueShift + 60) % 360}, 100%, 35%)`);
      grad.addColorStop(1, `hsl(${(hueShift + 140) % 360}, 95%, 10%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Dalga çizgileri
      ctx.strokeStyle = `hsla(${(hueShift + 90) % 360}, 100%, 75%, 0.8)`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x < w; x += 10) {
        const y = h / 2 + Math.sin(x * 0.015 + time * 3) * 60 + Math.cos(x * 0.03 - time * 2) * 30;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Cyber Hologram Yazı
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 52px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = `hsl(${(hueShift + 60) % 360}, 100%, 60%)`;
      ctx.shadowBlur = 25;
      ctx.fillText("HDK LED STUDIO", w / 2, h / 2 - 30);

      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.shadowBlur = 15;
      ctx.fillText(`${pitch.name.toUpperCase()} • 3840Hz ULTRA HD`, w / 2, h / 2 + 35);
      ctx.shadowBlur = 0;
    } else if (contentMode === "nature") {
      // Sinematik Altın Gün Batımı & Dağ Gradyanı
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(0.4, "#ea580c");
      grad.addColorStop(0.7, "#fbbf24");
      grad.addColorStop(1, "#312e81");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Parlak Güneş Halesi
      const sunY = h * 0.45 + Math.sin(time) * 10;
      const sunGrad = ctx.createRadialGradient(w * 0.5, sunY, 10, w * 0.5, sunY, 180);
      sunGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
      sunGrad.addColorStop(0.3, "rgba(254, 240, 138, 0.9)");
      sunGrad.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(w * 0.5, sunY, 180, 0, Math.PI * 2);
      ctx.fill();

      // Siluet Şehir / Manzara
      ctx.fillStyle = "#090d16";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= w; i += 40) {
        const mh = Math.sin(i * 0.02) * 50 + Math.cos(i * 0.008) * 40 + 90;
        ctx.lineTo(i, h - mh);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Alt Rozet
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("4K HDR SİNEMATİK RENK DOYGUNLUĞU", w / 2, h * 0.2);
    } else if (contentMode === "grid") {
      // Mühendislik Test Deseni & Kabin / Modül Çizgileri
      ctx.fillStyle = "#0a0a0c";
      ctx.fillRect(0, 0, w, h);

      // İnce piksel ızgarası
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1;
      const step = 32;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Kabin Sınırları (Yeşil Kalın Çizgiler)
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3;
      const cabWidthPx = w / cabCols;
      const cabHeightPx = h / cabRows;

      for (let c = 0; c <= cabCols; c++) {
        const cx = c * cabWidthPx;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
      }
      for (let r = 0; r <= cabRows; r++) {
        const cy = r * cabHeightPx;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();
      }

      // Merkez Hedef Çemberi
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 80, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 40, 0, Math.PI * 2);
      ctx.stroke();

      // Teknik Bilgiler Metni
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`KALİBRASYON: ${cabCols}x${cabRows} = ${cabCols * cabRows} KABİN (500x500mm)`, w / 2, h / 2 - 15);
      ctx.font = "bold 20px monospace";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`PİTCH: ${pitch.name} | PİKSEL ARALIĞI: ${pitch.pitchMm}mm`, w / 2, h / 2 + 25);
    } else if (contentMode === "user_image" && userImgRef.current) {
      // Müşterinin Kendi Yüklediği Fotoğraf / Afiş
      ctx.drawImage(userImgRef.current, 0, 0, w, h);

      // İnce LED nokta dokusu
      ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
      for (let y = 0; y < h; y += 6) {
        ctx.fillRect(0, y, w, 1.5);
      }
    } else if (contentMode === "custom") {
      // Kullanıcı Kendi Yazısı
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "#881337");
      grad.addColorStop(0.5, "#dc2626");
      grad.addColorStop(1, "#991b1b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Dinamik Nokta Efekti (LED Simülasyonu)
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      for (let y = 0; y < h; y += 8) {
        ctx.fillRect(0, y, w, 2);
      }

      // Büyük Özel Metin
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 12;
      const displayTxt = customText.trim() ? customText : "HDK LED EKRAN";
      ctx.fillText(displayTxt.toUpperCase(), w / 2, h / 2 - 25);

      ctx.font = "600 24px system-ui, sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.shadowBlur = 8;
      ctx.fillText("HDK GÜVENLİK & LED TEKNOLOJİLERİ • 0537 256 87 56", w / 2, h / 2 + 40);
      ctx.shadowBlur = 0;
    } else {
      // Default: "commercial" (Canlı Mağaza & Reklam Vitrini)
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#09090b");
      grad.addColorStop(0.5, "#18181b");
      grad.addColorStop(1, "#09090b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Kırmızı & Mavi Neon Işık Hüzmeleri
      const pulse = Math.sin(time * 2) * 0.15 + 0.85;
      const redGrad = ctx.createRadialGradient(w * 0.2, h * 0.4, 10, w * 0.2, h * 0.4, 300);
      redGrad.addColorStop(0, `rgba(220, 38, 38, ${0.45 * pulse})`);
      redGrad.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = redGrad;
      ctx.fillRect(0, 0, w, h);

      const blueGrad = ctx.createRadialGradient(w * 0.8, h * 0.6, 10, w * 0.8, h * 0.6, 300);
      blueGrad.addColorStop(0, `rgba(37, 99, 235, ${0.4 * pulse})`);
      blueGrad.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = blueGrad;
      ctx.fillRect(0, 0, w, h);

      // Başlık
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 52px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(220, 38, 38, 0.7)";
      ctx.shadowBlur = 20;
      ctx.fillText("HDK LED EKRAN SİSTEMLERİ", w / 2, h * 0.32);

      // Alt Slogan
      ctx.font = "bold 26px system-ui, sans-serif";
      ctx.fillStyle = "#facc15";
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 10;
      ctx.fillText("YÜKSEK PARLAKLIK • SIFIR BİRLEŞİM ÇİZGİSİ • 2 YIL GARANTİ", w / 2, h * 0.52);

      // Çağrı & İletişim Bandı
      ctx.fillStyle = "rgba(220, 38, 38, 0.9)";
      ctx.fillRect(w * 0.15, h * 0.68, w * 0.7, 50);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText("ÜCRETSİZ YERİNDE KEŞİF & 3D PROJELENDİRME: 0537 256 87 56", w / 2, h * 0.73);
      ctx.shadowBlur = 0;
    }

    // İsteğe bağlı kabin derz çizgileri kaplaması
    if (showCabinetsGrid && contentMode !== "grid") {
      ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
      ctx.lineWidth = 1.5;
      const cabWidthPx = w / cabCols;
      const cabHeightPx = h / cabRows;

      for (let c = 1; c < cabCols; c++) {
        const cx = c * cabWidthPx;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
      }
      for (let r = 1; r < cabRows; r++) {
        const cy = r * cabHeightPx;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.stroke();
      }
    }

    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
  }, [widthMeters, heightMeters, pitch, contentMode, customText, showCabinetsGrid]);

  // 2. THREE.JS SCENE BUILDER
  const buildLedScreen = useCallback(() => {
    if (!sceneRef.current || !textureRef.current) return;
    const scene = sceneRef.current;

    // Önceki ekran grubunu temizle
    if (screenGroupRef.current) {
      scene.remove(screenGroupRef.current);
    }
    if (envGroupRef.current) {
      scene.remove(envGroupRef.current);
    }
    if (dimensionGroupRef.current) {
      scene.remove(dimensionGroupRef.current);
    }

    const screenGroup = new THREE.Group();
    screenGroupRef.current = screenGroup;

    const envGroup = new THREE.Group();
    envGroupRef.current = envGroup;

    const dimGroup = new THREE.Group();
    dimensionGroupRef.current = dimGroup;

    // Ölçüler
    const W = widthMeters;
    const H = heightMeters;
    const D = 0.09; // 90mm kabin derinliği
    const elevation = Math.max(0.6, 1.2 - H * 0.15); // Ekranın yerden yüksekliği

    // --- A. LED EKRAN KASASI (DIE-CAST ALÜMİNYUM KABİN) ---
    // 1. Ekran Ön Paneli (Display Face)
    const frontGeom = new THREE.PlaneGeometry(W, H);
    const frontMat = new THREE.MeshStandardMaterial({
      map: textureRef.current,
      roughness: 0.25,
      metalness: 0.1,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textureRef.current,
      emissiveIntensity: pitch.brightnessNits > 3000 ? 0.95 : 0.75,
    });
    const frontMesh = new THREE.Mesh(frontGeom, frontMat);
    frontMesh.position.set(0, elevation + H / 2, D / 2 + 0.001);
    frontMesh.castShadow = false;
    frontMesh.receiveShadow = false;
    screenGroup.add(frontMesh);
    screenMeshRef.current = frontMesh;

    // 2. Ekran Kasa Gövdesi (Cabinet Box)
    const cabinetGeom = new THREE.BoxGeometry(W, H, D);
    const cabinetMat = new THREE.MeshStandardMaterial({
      color: cabinetType === "diecast" ? 0x18181b : 0x09090b,
      roughness: 0.4,
      metalness: 0.8,
    });
    const cabinetMesh = new THREE.Mesh(cabinetGeom, cabinetMat);
    cabinetMesh.position.set(0, elevation + H / 2, 0);
    cabinetMesh.castShadow = true;
    cabinetMesh.receiveShadow = true;
    screenGroup.add(cabinetMesh);

    // 3. İnce Çerçeve / Bevel Kenarlık (Anodize Alüminyum Kenar)
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      roughness: 0.3,
      metalness: 0.9,
    });
    const frameThickness = 0.02;
    // Üst kenar
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(W + frameThickness * 2, frameThickness, D + 0.005), frameMat);
    topFrame.position.set(0, elevation + H + frameThickness / 2, 0);
    screenGroup.add(topFrame);
    // Alt kenar
    const botFrame = new THREE.Mesh(new THREE.BoxGeometry(W + frameThickness * 2, frameThickness, D + 0.005), frameMat);
    botFrame.position.set(0, elevation - frameThickness / 2, 0);
    screenGroup.add(botFrame);
    // Sol kenar
    const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(frameThickness, H, D + 0.005), frameMat);
    leftFrame.position.set(-W / 2 - frameThickness / 2, elevation + H / 2, 0);
    screenGroup.add(leftFrame);
    // Sağ kenar
    const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(frameThickness, H, D + 0.005), frameMat);
    rightFrame.position.set(W / 2 + frameThickness / 2, elevation + H / 2, 0);
    screenGroup.add(rightFrame);

    // 4. Arka Kabin Ayrıntıları (Power Box & Fan Vents & Kablolar)
    const cabCols = Math.max(1, Math.round(W / 0.5));
    const cabRows = Math.max(1, Math.round(H / 0.5));
    const colStep = W / cabCols;
    const rowStep = H / cabRows;

    const rearBoxMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.5,
      metalness: 0.7,
    });
    const statusLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e }); // Yeşil senkron led

    for (let c = 0; c < cabCols; c++) {
      for (let r = 0; r < cabRows; r++) {
        const cx = -W / 2 + colStep * (c + 0.5);
        const cy = elevation + rowStep * (r + 0.5);

        // Her kabin arkasındaki güç kaynağı kutusu
        const rearBox = new THREE.Mesh(new THREE.BoxGeometry(colStep * 0.65, rowStep * 0.65, 0.025), rearBoxMat);
        rearBox.position.set(cx, cy, -D / 2 - 0.0125);
        screenGroup.add(rearBox);

        // Durum Göstergesi LED
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), statusLedMat);
        led.position.set(cx + colStep * 0.22, cy + rowStep * 0.22, -D / 2 - 0.026);
        screenGroup.add(led);
      }
    }

    // 5. Ekranın Zemin Parlaması (Dynamic Ambient Glow)
    if (glowLightRef.current) {
      glowLightRef.current.position.set(0, elevation * 0.5, 1.2);
      glowLightRef.current.color = new THREE.Color(contentMode === "cyber" ? 0x38bdf8 : contentMode === "nature" ? 0xf97316 : 0xdc2626);
      glowLightRef.current.intensity = pitch.brightnessNits > 3000 ? 3.5 : 2.0;
      glowLightRef.current.distance = Math.max(4, W * 1.5);
    }

    // --- B. ÇEVRE & MONTAJ SİSTEMİ (ENVIRONMENT) ---
    if (environment === "outdoor") {
      // Dış Mekan Sahne Truss (Kafes Alüminyum İskelet) veya Ağır Hizmet Direkleri
      const trussMat = new THREE.MeshStandardMaterial({
        color: 0x71717a,
        metalness: 0.85,
        roughness: 0.35,
      });

      // Sol ve Sağ Taşıyıcı Sütunlar
      const poleRadius = 0.06;
      const poleHeight = elevation + H + 0.4;
      const leftPole = new THREE.Mesh(new THREE.CylinderGeometry(poleRadius, poleRadius, poleHeight, 16), trussMat);
      leftPole.position.set(-W / 2 - 0.15, poleHeight / 2, -D / 2 - 0.12);
      leftPole.castShadow = true;
      envGroup.add(leftPole);

      const rightPole = new THREE.Mesh(new THREE.CylinderGeometry(poleRadius, poleRadius, poleHeight, 16), trussMat);
      rightPole.position.set(W / 2 + 0.15, poleHeight / 2, -D / 2 - 0.12);
      rightPole.castShadow = true;
      envGroup.add(rightPole);

      // Arka Çapraz Bağlantı Boruları (Truss X-Bracing)
      const crossBeamTop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, W + 0.4, 12), trussMat);
      crossBeamTop.rotation.z = Math.PI / 2;
      crossBeamTop.position.set(0, elevation + H + 0.1, -D / 2 - 0.12);
      envGroup.add(crossBeamTop);

      const crossBeamBot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, W + 0.4, 12), trussMat);
      crossBeamBot.rotation.z = Math.PI / 2;
      crossBeamBot.position.set(0, elevation * 0.6, -D / 2 - 0.12);
      envGroup.add(crossBeamBot);

      // Zemin Taban Plakaları (Heavy Steel Baseplates)
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });
      const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.8), baseMat);
      leftBase.position.set(-W / 2 - 0.15, 0.02, -D / 2 - 0.12);
      envGroup.add(leftBase);

      const rightBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.8), baseMat);
      rightBase.position.set(W / 2 + 0.15, 0.02, -D / 2 - 0.12);
      envGroup.add(rightBase);
    } else if (environment === "indoor") {
      // İç Mekan Modern Ahşap / Akustik Duvar Kaplaması
      const wallW = Math.max(W + 2.0, 5.0);
      const wallH = Math.max(H + 1.8, 4.0);
      const wallGeom = new THREE.BoxGeometry(wallW, wallH, 0.08);
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.85,
        metalness: 0.05,
      });
      const wallMesh = new THREE.Mesh(wallGeom, wallMat);
      wallMesh.position.set(0, wallH / 2, -D / 2 - 0.06);
      wallMesh.receiveShadow = true;
      envGroup.add(wallMesh);

      // Duvar altı LED şerit aydınlatması
      const stripGeom = new THREE.BoxGeometry(wallW - 0.2, 0.02, 0.02);
      const stripMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const stripMesh = new THREE.Mesh(stripGeom, stripMat);
      stripMesh.position.set(0, 0.02, -D / 2 - 0.01);
      envGroup.add(stripMesh);
    } else {
      // Showroom: Minimalist Zemin Standı (Hafif Şık Ayaklar)
      const standMat = new THREE.MeshStandardMaterial({
        color: 0x27272a,
        roughness: 0.3,
        metalness: 0.9,
      });
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, elevation, 16), standMat);
      leg1.position.set(-W * 0.35, elevation / 2, 0);
      screenGroup.add(leg1);

      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, elevation, 16), standMat);
      leg2.position.set(W * 0.35, elevation / 2, 0);
      screenGroup.add(leg2);

      const foot1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.6), standMat);
      foot1.position.set(-W * 0.35, 0.01, 0);
      screenGroup.add(foot1);

      const foot2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.6), standMat);
      foot2.position.set(W * 0.35, 0.01, 0);
      screenGroup.add(foot2);
    }

    // --- C. 3D ÖLÇÜ ÇİZGİLERİ (DIMENSIONS LINES & LABELS) ---
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
    
    // Genişlik Çizgisi (Üstte)
    const wLinePoints = [
      new THREE.Vector3(-W / 2, elevation + H + 0.18, 0),
      new THREE.Vector3(W / 2, elevation + H + 0.18, 0),
    ];
    const wLineGeom = new THREE.BufferGeometry().setFromPoints(wLinePoints);
    const wLine = new THREE.Line(wLineGeom, lineMat);
    dimGroup.add(wLine);

    // Genişlik Ok uçları
    const tickMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
    const wTick1 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-W / 2, elevation + H + 0.12, 0),
        new THREE.Vector3(-W / 2, elevation + H + 0.24, 0),
      ]),
      tickMat
    );
    dimGroup.add(wTick1);
    const wTick2 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(W / 2, elevation + H + 0.12, 0),
        new THREE.Vector3(W / 2, elevation + H + 0.24, 0),
      ]),
      tickMat
    );
    dimGroup.add(wTick2);

    // Yükseklik Çizgisi (Sağda)
    const hLinePoints = [
      new THREE.Vector3(W / 2 + 0.18, elevation, 0),
      new THREE.Vector3(W / 2 + 0.18, elevation + H, 0),
    ];
    const hLineGeom = new THREE.BufferGeometry().setFromPoints(hLinePoints);
    const hLine = new THREE.Line(hLineGeom, lineMat);
    dimGroup.add(hLine);

    const hTick1 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(W / 2 + 0.12, elevation, 0),
        new THREE.Vector3(W / 2 + 0.24, elevation, 0),
      ]),
      tickMat
    );
    dimGroup.add(hTick1);
    const hTick2 = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(W / 2 + 0.12, elevation + H, 0),
        new THREE.Vector3(W / 2 + 0.24, elevation + H, 0),
      ]),
      tickMat
    );
    dimGroup.add(hTick2);

    scene.add(screenGroup);
    scene.add(envGroup);
    scene.add(dimGroup);
  }, [widthMeters, heightMeters, pitch, cabinetType, environment, contentMode]);

  // 3. KAMERA AÇILARI ARASINDA GEÇİŞ
  const setCameraPreset = (preset: "front" | "perspective" | "back" | "macro") => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    setActiveCamPreset(preset);

    const H = heightMeters;
    const W = widthMeters;
    const maxDim = Math.max(W, H);
    const targetY = 1.2 + H * 0.35;

    controls.target.set(0, targetY, 0);

    if (preset === "front") {
      camera.position.set(0, targetY, maxDim * 1.5);
    } else if (preset === "perspective") {
      camera.position.set(maxDim * 0.9, targetY + maxDim * 0.4, maxDim * 1.3);
    } else if (preset === "back") {
      camera.position.set(0.1, targetY, -maxDim * 1.4);
    } else if (preset === "macro") {
      // Piksellere 25cm mesafeden yakın çekim
      camera.position.set(0, targetY, 0.4);
      controls.target.set(0, targetY, 0);
    }

    controls.update();
  };

  // 4. THREE.JS INITIALIZATION
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    initTextureCanvas();

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.04);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.02; // Zeminin altına geçmeyi engelle
    controls.minDistance = 0.25;
    controls.maxDistance = 25;
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(5, 8, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0001;
    scene.add(dirLight);

    // Arka Ters Işık (Rim Light)
    const backLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    backLight.position.set(-4, 6, -5);
    scene.add(backLight);

    // Ekranın Yerden Yansıyan Dinamik Işığı
    const glowLight = new THREE.PointLight(0xdc2626, 2.5, 8);
    glowLight.position.set(0, 0.5, 1.0);
    scene.add(glowLight);
    glowLightRef.current = glowLight;

    // Yansıtıcı Stüdyo Zemini
    const floorGeom = new THREE.PlaneGeometry(35, 35);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.35,
      metalness: 0.5,
    });
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Zemin İnce Izgarası
    const grid = new THREE.GridHelper(35, 35, 0x27272a, 0x18181b);
    grid.position.y = 0.002;
    scene.add(grid);

    // İlk Kamera Pozisyonu
    setCameraPreset("perspective");

    // Resize Handler
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      drawScreenContent(elapsedTime);

      if (controlsRef.current) {
        if (isRotating) {
          controlsRef.current.autoRotate = true;
          controlsRef.current.autoRotateSpeed = 1.2;
        } else {
          controlsRef.current.autoRotate = false;
        }
        controlsRef.current.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      controls.dispose();
      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [initTextureCanvas]);

  // Model güncelleme efekti (boyut, pitch veya ortam değiştiğinde)
  useEffect(() => {
    buildLedScreen();
  }, [buildLedScreen]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative w-full h-[520px] sm:h-[620px] lg:h-[680px] bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl select-none group">
      {/* 3D WebGL Canvas Konteyneri */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* ÜST SOL ROZETLER: Ölçü & Çözünürlük Göstergesi */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span>{widthMeters.toFixed(2)}m × {heightMeters.toFixed(2)}m</span>
          <span className="text-slate-400 font-normal">({(widthMeters * heightMeters).toFixed(2)} m²)</span>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg">
          <span className="text-blue-400 font-bold">{pitch.name}</span>
          <span className="text-slate-400">|</span>
          <span className="text-emerald-400 font-mono">
            {Math.round((widthMeters * 1000) / pitch.pitchMm)} × {Math.round((heightMeters * 1000) / pitch.pitchMm)} px
          </span>
        </div>
      </div>

      {/* ÜST SAĞ: Kamera & Görünüm Butonları */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsRotating((prev) => !prev)}
          className={`p-2.5 rounded-xl text-xs font-semibold backdrop-blur-md border transition-all ${
            isRotating
              ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30"
              : "bg-slate-900/80 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800"
          }`}
          title="Otomatik 360° Döndür"
        >
          <RotateCcw className={`w-4 h-4 ${isRotating ? "animate-spin" : ""}`} />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-2.5 rounded-xl text-xs font-semibold bg-slate-900/80 border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800 backdrop-blur-md transition-all"
          title="Tam Ekran 3D"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* ALT MERKEZ: Hızlı Kamera Bakış Açısı Butonları */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 p-1 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-800/90 shadow-2xl">
        <button
          type="button"
          onClick={() => setCameraPreset("perspective")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeCamPreset === "perspective"
              ? "bg-red-600 text-white shadow-md shadow-red-600/25"
              : "text-slate-400 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>3D Stüdyo</span>
        </button>

        <button
          type="button"
          onClick={() => setCameraPreset("front")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeCamPreset === "front"
              ? "bg-red-600 text-white shadow-md shadow-red-600/25"
              : "text-slate-400 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Ön Cephe</span>
        </button>

        <button
          type="button"
          onClick={() => setCameraPreset("back")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeCamPreset === "back"
              ? "bg-red-600 text-white shadow-md shadow-red-600/25"
              : "text-slate-400 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Arka Kabin &amp; Kilit</span>
        </button>

        <button
          type="button"
          onClick={() => setCameraPreset("macro")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeCamPreset === "macro"
              ? "bg-red-600 text-white shadow-md shadow-red-600/25"
              : "text-slate-400 hover:text-white hover:bg-slate-800/70"
          }`}
        >
          <ZoomIn className="w-3.5 h-3.5" />
          <span>Piksel Yakın Çekim</span>
        </button>
      </div>

      {/* SAĞ ALT: Kullanım İpucu */}
      <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-medium pointer-events-none bg-slate-900/60 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-800/50">
        <span>🖱️ Fareyle 360° Çevir / Yakınlaştır</span>
      </div>
    </div>
  );
}
