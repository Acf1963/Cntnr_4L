import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildContainer4L, Container4LSceneHandle } from '../scene/buildContainer4L';
import { createProceduralTextures } from '../scene/textures';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  LIGHTING_PRESETS,
  LightingConfig,
  MaterialConfig,
  PHOTOREAL_IMAGE_PATH,
} from '../types/architecture';

export interface ContainerViewport3DHandle {
  captureKeyframeDataUrl: () => string | null;
}

interface ContainerViewport3DProps {
  materials: MaterialConfig;
  lighting: LightingConfig;
  explodeAmount: number;
  activePreset: CameraPresetId;
  presetTriggerCount: number;
  isPlayingReel: boolean;
  onUserInteract?: () => void;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _sunPos = new THREE.Vector3();
const _skyTopColor = new THREE.Color();
const _skyHorizColor = new THREE.Color();
const _fogColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ContainerViewport3D = forwardRef<
  ContainerViewport3DHandle,
  ContainerViewport3DProps
>(function ContainerViewport3D(
  {
    materials,
    lighting,
    explodeAmount,
    activePreset,
    presetTriggerCount,
    isPlayingReel,
    onUserInteract,
  },
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Mutable refs so React UI updates never re-initialize the WebGL scene
  const materialsRef = useRef(materials);
  const lightingRef = useRef(lighting);
  const explodeRef = useRef(explodeAmount);
  const reelRef = useRef(isPlayingReel);
  const onUserInteractRef = useRef(onUserInteract);

  materialsRef.current = materials;
  lightingRef.current = lighting;
  explodeRef.current = explodeAmount;
  reelRef.current = isPlayingReel;
  onUserInteractRef.current = onUserInteract;

  const sceneApiRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    model: Container4LSceneHandle;
    sunLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    skyMat: THREE.ShaderMaterial;
    requestRender: () => void;
    triggerCameraPreset: (presetId: CameraPresetId) => void;
    syncLighting: (cfg: LightingConfig) => void;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    captureKeyframeDataUrl: () => {
      const api = sceneApiRef.current;
      if (!api) return null;
      api.renderer.render(api.scene, api.camera);
      return api.renderer.domElement.toDataURL('image/png');
    },
  }));

  // Initialize Three.js Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const initPreset = LIGHTING_PRESETS[lightingRef.current.preset];
    scene.fog = new THREE.FogExp2(initPreset.fogColor, 0.0085);

    // Mandatory studio environment reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Procedural Sky Gradient Dome
    const skyGeo = new THREE.SphereGeometry(120, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(initPreset.skyTop) },
        horizonColor: { value: new THREE.Color(initPreset.skyHorizon) },
        bottomColor: { value: new THREE.Color('#302d28') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(horizonColor, topColor, pow(max(h, 0.0), 0.55));
          col = mix(col, bottomColor, smoothstep(0.0, -0.22, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Camera & OrbitControls
    const heroCam = CAMERA_PRESETS[0];
    const camera = new THREE.PerspectiveCamera(heroCam.fov, width / height, 0.15, 220);
    camera.position.set(...heroCam.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...heroCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 36;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.15;
    controls.update();

    // 3-Point Architectural Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initPreset.hemiSky,
      initPreset.hemiGround,
      initPreset.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initPreset.sunColor,
      initPreset.sunIntensity
    );
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 70;
    const shadowBound = 20;
    sunLight.shadow.camera.left = -shadowBound;
    sunLight.shadow.camera.right = shadowBound;
    sunLight.shadow.camera.top = shadowBound;
    sunLight.shadow.camera.bottom = -shadowBound;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);
    scene.add(sunLight.target);
    sunLight.target.position.set(-0.8, 2.2, -0.4);

    const rimLight = new THREE.DirectionalLight(0x9ec0db, 0.55);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // Build Procedural Textures & Container 4L Architectural Model
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures = createProceduralTextures(maxAnisotropy);
    const model = buildContainer4L(textures, materialsRef.current, isSoftwareGl);
    scene.add(model.root);

    // Helper: Update Sun & Atmospheric Palette
    const syncLighting = (cfg: LightingConfig) => {
      const preset = LIGHTING_PRESETS[cfg.preset];
      const az = THREE.MathUtils.degToRad(cfg.sunAzimuth);
      const el = THREE.MathUtils.degToRad(cfg.sunElevation);
      const radius = 28;
      _sunPos.set(
        radius * Math.cos(el) * Math.sin(az),
        radius * Math.sin(el),
        radius * Math.cos(el) * Math.cos(az)
      );
      sunLight.position.copy(_sunPos);
      sunLight.color.set(preset.sunColor);
      sunLight.intensity = preset.sunIntensity;

      hemiLight.color.set(preset.hemiSky);
      hemiLight.groundColor.set(preset.hemiGround);
      hemiLight.intensity = preset.hemiIntensity;

      _skyTopColor.set(preset.skyTop);
      _skyHorizColor.set(preset.skyHorizon);
      _fogColor.set(preset.fogColor);

      skyMat.uniforms.topColor.value.copy(_skyTopColor);
      skyMat.uniforms.horizonColor.value.copy(_skyHorizColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_fogColor);
      }

      model.updateInteriorGlow(cfg.interiorGlow);
    };

    syncLighting(lightingRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation & Coalesced On-Demand Rendering State
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDisposed = false;
    let lastTime = performance.now();

    let camTransitionActive = false;
    let targetFov = heroCam.fov;
    _targetPos.set(...heroCam.position);
    _targetLook.set(...heroCam.target);

    let currentExplode = explodeRef.current;
    let reelTime = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth Layer Explode damping
        if (Math.abs(currentExplode - explodeRef.current) > 0.001) {
          currentExplode = THREE.MathUtils.damp(
            currentExplode,
            explodeRef.current,
            7.5,
            dt
          );
          model.setExplode(currentExplode);
          needsMoreFrames = true;
        } else if (currentExplode !== explodeRef.current) {
          currentExplode = explodeRef.current;
          model.setExplode(currentExplode);
        }

        // Smooth Cinematic Camera-Movement Keyframe Reel
        if (reelRef.current) {
          camTransitionActive = false;
          reelTime += dt * 0.24;
          const angle = 0.68 + Math.sin(reelTime * 0.7) * 0.48;
          const dist = 19.5 - Math.cos(reelTime * 0.5) * 3.2;
          const elev = 4.4 + Math.sin(reelTime * 0.9) * 2.1;
          _targetPos.set(
            Math.sin(angle) * dist,
            elev,
            Math.cos(angle) * dist
          );
          _targetLook.set(-0.8, 2.35, -0.4);

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.2, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 3.2, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 3.2, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 3.2, dt);
          needsMoreFrames = true;
        } else if (camTransitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.5, dt);

          if (Math.abs(camera.fov - targetFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.5, dt);
            camera.updateProjectionMatrix();
          }

          const distPos = camera.position.distanceTo(_targetPos);
          const distLook = controls.target.distanceTo(_targetLook);
          if (distPos < 0.03 && distLook < 0.03) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            camTransitionActive = false;
          } else {
            needsMoreFrames = true;
          }
        }

        const didOrbitMove = controls.update();
        if (didOrbitMove) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    const triggerCameraPreset = (presetId: CameraPresetId) => {
      const preset = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
      _targetPos.set(...preset.position);
      _targetLook.set(...preset.target);
      targetFov = preset.fov;
      camTransitionActive = true;
      lastTime = performance.now();
      requestRender();
    };

    const handleControlsStart = () => {
      camTransitionActive = false;
      onUserInteractRef.current?.();
    };

    const handleControlsChange = () => {
      requestRender();
    };

    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    sceneApiRef.current = {
      renderer,
      scene,
      camera,
      controls,
      model,
      sunLight,
      hemiLight,
      skyMat,
      requestRender,
      triggerCameraPreset,
      syncLighting,
    };

    // Initial render
    requestRender();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      model.dispose();
      textures.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // Sync material updates without recreating WebGL scene
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.model.updateMaterials(materials);
    api.requestRender();
  }, [materials]);

  // Sync lighting & sun updates
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.syncLighting(lighting);
    api.requestRender();
  }, [lighting]);

  // Sync layer explode slider
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.requestRender();
  }, [explodeAmount]);

  // Trigger camera preset glide
  useEffect(() => {
    if (presetTriggerCount === 0) return;
    const api = sceneApiRef.current;
    if (!api) return;
    api.triggerCameraPreset(activePreset);
  }, [activePreset, presetTriggerCount]);

  // Trigger camera reel loop
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    if (isPlayingReel) {
      api.requestRender();
    }
  }, [isPlayingReel]);

  return (
    <div className="relative w-full h-full bg-[#121311] overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#121311] p-6 text-center">
          <img
            src={PHOTOREAL_IMAGE_PATH}
            alt="Container 4L — Renderização Arquitetônica Fotorrealista"
            referrerPolicy="no-referrer"
            className="max-w-3xl w-full rounded-xl border border-white/10 object-cover shadow-2xl mb-4"
          />
          <p className="text-sm text-[#a09d95]">
            O contexto WebGL 3D não está disponível neste dispositivo. Exibindo o quadro-chave fotorrealista.
          </p>
        </div>
      )}
    </div>
  );
});
