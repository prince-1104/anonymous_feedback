import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RED = 0xc4161c;
const INK = '#13233f';
const SLOT_Y = 2.72;
const LETTER_COUNT = 8;
const FLIGHT_SECONDS = 1.7;
const IDLE_POST_SECONDS = 5;

type Letter = {
  mesh: THREE.Mesh;
  index: number;
  /** null while drifting, 0..1 while flying into the slot */
  flight: number | null;
  path: THREE.CatmullRomCurve3 | null;
  from: THREE.Quaternion;
  /** 0..1 grow-in after a letter has been posted and comes back round */
  appear: number;
};

export type PostboxScene = {
  post: () => void;
  dispose: () => void;
};

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function letterFront(paper: string) {
  return canvasTexture(512, 320, (ctx) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 512, 320);
    // Address, scribbled out: these letters are unsigned.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    [230, 170, 200].forEach((length, row) => {
      ctx.beginPath();
      ctx.moveTo(60, 165 + row * 42);
      ctx.lineTo(60 + length, 165 + row * 42);
      ctx.stroke();
    });
    ctx.fillStyle = '#c4161c';
    ctx.fillRect(400, 30, 78, 94);
    ctx.fillStyle = '#f6b81a';
    ctx.beginPath();
    ctx.arc(439, 77, 22, 0, Math.PI * 2);
    ctx.fill();
  });
}

function letterBack(paper: string) {
  return canvasTexture(512, 320, (ctx) => {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = 'rgba(19, 35, 63, 0.3)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(256, 185);
    ctx.lineTo(512, 0);
    ctx.stroke();
  });
}

function plateTexture(fontFamily: string) {
  return canvasTexture(1024, 560, (ctx) => {
    ctx.fillStyle = '#fbfcfd';
    ctx.fillRect(0, 0, 1024, 560);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.strokeRect(28, 28, 968, 504);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = `800 142px ${fontFamily}`;
    ctx.fillText('TRUE', 512, 200);
    ctx.fillText('FEEDBACK', 512, 350);
    ctx.fillStyle = '#c4161c';
    ctx.font = `700 58px ${fontFamily}`;
    ctx.fillText('NO SENDER NEEDED', 512, 462);
  });
}

function buildPostbox(fontFamily: string) {
  const box = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: RED,
    roughness: 0.42,
    clearcoat: 0.8,
    clearcoatRoughness: 0.22,
  });
  const iron = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.55 });
  const hole = new THREE.MeshBasicMaterial({ color: 0x07090d });

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    box.add(mesh);
    return mesh;
  };
  const lathe = (points: [number, number][]) =>
    new THREE.LatheGeometry(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
      72
    );
  // A strip that hugs the curved body, centred on the front.
  const wrap = (radius: number, height: number, angle: number) =>
    new THREE.CylinderGeometry(radius, radius, height, 48, 1, true, -angle / 2, angle);

  add(lathe([[0, 0], [1.1, 0], [1.14, 0.04], [1.14, 0.38], [1.08, 0.46], [0, 0.46]]), iron);
  add(lathe([[1.0, 0.44], [1.0, 3.25], [1.03, 3.3]]), paint);
  const cap = new THREE.SplineCurve(
    [
      [1.0, 3.24], [1.15, 3.26], [1.21, 3.36], [1.17, 3.49],
      [1.07, 3.57], [0.84, 3.76], [0.45, 3.9], [0, 3.94],
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  add(new THREE.LatheGeometry(cap.getPoints(60), 72), paint);

  add(wrap(1.012, 0.2, 1.3), hole, SLOT_Y).castShadow = false;
  const hood = add(new THREE.BoxGeometry(1.34, 0.09, 0.5), paint, SLOT_Y + 0.17, 0.93);
  hood.rotation.x = 0.22;
  add(new THREE.BoxGeometry(1.3, 0.07, 0.36), paint, SLOT_Y - 0.14, 0.9);

  add(
    wrap(1.014, 0.98, 1.72),
    new THREE.MeshPhysicalMaterial({
      map: plateTexture(fontFamily),
      roughness: 0.35,
      clearcoat: 0.6,
    }),
    1.86
  ).castShadow = false;
  // Collection door: a dark seam with a slightly smaller painted panel over it.
  add(wrap(1.006, 0.72, 1.3), hole, 0.92).castShadow = false;
  add(wrap(1.016, 0.68, 1.26), paint, 0.92).castShadow = false;
  const lock = add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24), iron, 0.92);
  lock.position.set(Math.sin(0.48) * 1.02, 0.92, Math.cos(0.48) * 1.02);
  lock.rotation.set(Math.PI / 2, 0, -0.48, 'YXZ');

  return box;
}

export function createPostboxScene(
  container: HTMLElement,
  { shift, idlePosts }: { shift: number; idlePosts: boolean }
): PostboxScene {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  room.dispose();
  pmrem.dispose();

  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ color: 0x13233f, opacity: 0.22 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const world = new THREE.Group();
  const box = buildPostbox(getComputedStyle(document.body).fontFamily);
  world.add(box);
  scene.add(world);

  const letterGeometry = new THREE.BoxGeometry(1, 0.62, 0.018);
  const letterMaterials = ['#ffffff', '#a9cbe3', '#f8d267'].map((paper) => {
    const edge = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 });
    const front = new THREE.MeshStandardMaterial({ map: letterFront(paper), roughness: 0.9 });
    const back = new THREE.MeshStandardMaterial({ map: letterBack(paper), roughness: 0.9 });
    return [edge, edge, edge, edge, front, back];
  });
  const letters: Letter[] = Array.from({ length: LETTER_COUNT }, (_, index) => {
    const mesh = new THREE.Mesh(letterGeometry, letterMaterials[index % 3]);
    mesh.castShadow = true;
    world.add(mesh);
    return { mesh, index, flight: null, path: null, from: new THREE.Quaternion(), appear: 1 };
  });

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  // Flat, short edge first, the way a letter goes through a slot.
  const slotPose = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const pointer = new THREE.Vector2();
  let last = 0;
  let time = 0;
  let sinceIdlePost = 0;
  let bump = 0;
  let frame = 0;
  let visible = true;

  const drift = ({ mesh, index }: Letter) => {
    const angle = (index / LETTER_COUNT) * Math.PI * 2 + time * 0.16;
    const radius = 2 + (index % 3) * 0.32;
    mesh.position.set(
      Math.sin(angle) * radius,
      1.1 + ((index * 1.37) % 3) + Math.sin(time * 0.7 + index * 2) * 0.16,
      Math.cos(angle) * radius
    );
    mesh.rotation.set(
      Math.sin(time * 0.5 + index) * 0.5,
      angle + Math.sin(time * 0.3 + index * 3) * 0.6,
      Math.cos(time * 0.4 + index * 2) * 0.35
    );
  };

  const post = () => {
    if (still) return;
    const ready = letters.filter((l) => l.flight === null && l.appear === 1);
    // The one nearest the front has the clearest run at the slot.
    const letter = ready.sort((a, b) => b.mesh.position.z - a.mesh.position.z)[0];
    if (!letter) return;
    const start = letter.mesh.position.clone();
    letter.from.copy(letter.mesh.quaternion);
    letter.path = new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3(start.x * 0.6, Math.max(start.y, SLOT_Y) + 0.7, 3),
      new THREE.Vector3(0, SLOT_Y + 0.06, 2.1),
      new THREE.Vector3(0, SLOT_Y, 1.2),
      new THREE.Vector3(0, SLOT_Y, 0.35),
    ]);
    letter.flight = 0;
    sinceIdlePost = 0;
  };

  const updateLetter = (letter: Letter, delta: number) => {
    const { mesh } = letter;
    if (letter.flight === null || !letter.path) {
      letter.appear = Math.min(1, letter.appear + delta * 1.4);
      mesh.scale.setScalar(Math.max(0.001, letter.appear));
      drift(letter);
      return;
    }
    letter.flight = Math.min(1, letter.flight + delta / FLIGHT_SECONDS);
    const t = letter.flight;
    const eased = t * t * (3 - 2 * t);
    letter.path.getPoint(eased, mesh.position);
    mesh.quaternion.slerpQuaternions(
      letter.from,
      slotPose,
      THREE.MathUtils.smoothstep(eased, 0, 0.55)
    );
    if (t === 1) {
      letter.flight = null;
      letter.path = null;
      letter.appear = 0;
      bump = 1;
    }
  };

  const render = () => renderer.render(scene, camera);

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += delta;
    sinceIdlePost += delta;
    if (idlePosts && sinceIdlePost > IDLE_POST_SECONDS) post();
    letters.forEach((letter) => updateLetter(letter, delta));

    bump = Math.max(0, bump - delta * 2.2);
    const squash = Math.sin(bump * Math.PI * 3) * bump * 0.035;
    box.scale.set(1 + squash, 1 - squash, 1 + squash);

    const turn = -0.42 + pointer.x * 0.4 + (window.scrollY / window.innerHeight) * 0.7;
    world.rotation.y = THREE.MathUtils.damp(world.rotation.y, turn, 4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.9 + pointer.y * 0.7, 4, delta);
    camera.lookAt(0, 2.05, 0);
    render();
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Step back on tall, narrow canvases so the box keeps its margins.
    camera.position.z = camera.aspect < 0.8 ? 8.8 / camera.aspect : 11;
    const offset = width >= 1024 ? shift : 0;
    camera.setViewOffset(width, height, -offset * width, 0, width, height);
    camera.lookAt(0, 2.05, 0);
    render();
  };

  const setRunning = () => {
    cancelAnimationFrame(frame);
    if (visible && !still) {
      last = performance.now();
      tick();
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    pointer.set(
      (event.clientX / window.innerWidth) * 2 - 1,
      (event.clientY / window.innerHeight) * 2 - 1
    );
  };
  const raycaster = new THREE.Raycaster();
  const onClick = (event: MouseEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      ),
      camera
    );
    if (raycaster.intersectObject(box).length) post();
  };

  camera.position.y = 2.9;
  world.rotation.y = -0.42;
  letters.forEach(drift);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    setRunning();
  });
  visibility.observe(container);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  renderer.domElement.addEventListener('click', onClick);

  return {
    post,
    dispose: () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        [object.material].flat().forEach((material) => {
          material.map?.dispose();
          material.dispose();
        });
      });
      sun.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
