export function create(ctx) {
  const { THREE, scene, camera, pointer, lowPower } = ctx;

  const count = lowPower ? 650 : 1400;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color('#7c9cff'),
    new THREE.Color('#37d6c8'),
    new THREE.Color('#c9d4ff'),
  ];

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 8.4;
    positions[i3 + 1] = (Math.random() - 0.5) * 5.6;
    positions[i3 + 2] = (Math.random() - 0.5) * 4.2 - 0.6;

    seeds[i3] = 0.35 + Math.random() * 0.9;
    seeds[i3 + 1] = Math.random() * Math.PI * 2;
    seeds[i3 + 2] = 0.4 + Math.random();

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: lowPower ? 0.048 : 0.036,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);

  let time = 0;
  let px = 0;
  let py = 0;

  function resize(width, height) {
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.9 ? 7.4 : 5;
    camera.updateProjectionMatrix();
  }

  function update(delta) {
    time += delta;

    const ease = Math.min(1, delta * 2.4);
    px += (pointer.x * 0.45 - px) * ease;
    py += (pointer.y * 0.32 - py) * ease;

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      positions[i3 + 1] += seeds[i3] * delta * 0.14;
      positions[i3] += Math.sin(time * 0.4 + seeds[i3 + 1]) * delta * 0.07;
      if (positions[i3 + 1] > 2.9) positions[i3 + 1] = -2.9;
    }
    geometry.attributes.position.needsUpdate = true;

    points.rotation.x = -py * 0.22;
    points.rotation.y = px * 0.32;
    points.position.x = px * 0.45;
    points.position.y = py * 0.3;
  }

  function dispose() {
    scene.remove(points);
    geometry.dispose();
    material.dispose();
  }

  return { update, resize, dispose };
}
