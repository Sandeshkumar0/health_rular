import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function createModels(scene) {
  const steel = { color: 0xc4d8e2, metalness: 0.95 };
  const teal = { color: 0x00a99e };
  const white = { color: 0xf6ffff };
  const dark = { color: 0x183848 };
  const syringe = new THREE.Group();
  scene.add(syringe);
  function mesh(parent, shape, options, y) {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.23, ...options });
    const item = new THREE.Mesh(shape, material);
    item.position.y = y;
    parent.add(item);
    return item;
  }
  function tube(y, radius, length, options, bottom = radius) {
    return mesh(syringe, new THREE.CylinderGeometry(radius, bottom, length, 64), options, y);
  }

  tube(-2.76, 0.017, 1.7, steel);
  tube(-1.86, 0.13, 0.35, steel, 0.07);
  tube(-1.6, 0.25, 0.36, teal, 0.13);
  tube(-1.37, 0.39, 0.16, white, 0.26);
  tube(0.13, 0.39, 2.86, { color: 0xb9efff, transparent: true, opacity: 0.29, depthWrite: false });
  tube(-0.42, 0.354, 1.78, { color: 0x02bcbf, roughness: 0.14 });
  tube(0.59, 0.36, 0.24, dark);
  for (const y of [0.48, 0.68]) tube(y, 0.369, 0.05, steel);
  tube(1.68, 0.19, 1.96, white);
  tube(1.55, 0.65, 0.105, white);
  tube(2.67, 0.45, 0.13, teal);
  tube(2.75, 0.39, 0.04, white);
  for (let i = 0; i < 24; i++) {
    const mark = mesh(syringe, new THREE.BoxGeometry(i % 5 ? 0.12 : 0.28, 0.018, 0.014),
      dark, -1.14 + i * 0.104);
    mark.position.z = 0.393;
    mark.position.x = -0.09;
  }
  syringe.rotation.set(0.23, 0.1, -0.68);
  syringe.position.set(0.25, 0.23, 0);

  function capsule(x, y, size, angle, color) {
    const group = new THREE.Group();
    for (const side of [-1, 1]) {
      const paint = side === 1 ? { color } : white;
      const radius = side === 1 ? 0.43 : 0.418;
      mesh(group, new THREE.CylinderGeometry(radius, radius, 0.61, 48), paint, side * 0.31);
      mesh(group, new THREE.SphereGeometry(radius, 48, 32), paint, side * 0.61);
    }
    group.scale.setScalar(size);
    group.position.set(x, y, 0.8);
    group.rotation.set(0.33, 0.1, angle);
    scene.add(group);
    return group;
  }
  return [syringe, capsule(-1.79, 1.43, 0.95, 0.66, 0xff605e),
    capsule(1.78, -1.59, 1.14, -1.02, 0x008f91),
    capsule(2.77, 0.35, 0.53, 0.5, 0xff9962)];
}

export default function MedicalScene() {
  const host = useRef(null);
  useEffect(() => {
    const node = host.current;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return;
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    node.append(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 40);
    camera.position.z = 10;
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    const environment = generator.fromScene(room);
    scene.environment = environment.texture;
    room.dispose();
    generator.dispose();
    const sun = new THREE.DirectionalLight(0xffffff, 1.65);
    sun.position.set(-3, 6, 5);
    scene.add(sun);
    const objects = createModels(scene);
    const render = () => renderer.render(scene, camera);
    const observer = new ResizeObserver(() => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(node.clientWidth, node.clientHeight);
      render();
    });
    observer.observe(node);
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      objects.forEach((item, i) => {
        gsap.to(item.position, { y: '+=0.22', repeat: -1, yoyo: true,
          duration: 2 + i * 0.32, ease: 'sine.inOut' });
      });
      gsap.to(objects.map(item => item.rotation), {
        z: i => i % 2 ? '+=1.9' : '-=1.1',
        scrollTrigger: { trigger: node, start: 'center center', end: 'bottom top', scrub: true },
      });
      const visibility = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) gsap.ticker.add(render);
        else gsap.ticker.remove(render);
      });
      visibility.observe(node);
      return () => {
        visibility.disconnect();
        gsap.ticker.remove(render);
      };
    });
    return () => {
      observer.disconnect();
      motion.revert();
      scene.traverse(item => {
        item.geometry?.dispose();
        item.material?.dispose();
      });
      environment.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);
  return <div ref={host} className="medical-scene" aria-hidden="true"><span>💊 💉</span></div>;
}
