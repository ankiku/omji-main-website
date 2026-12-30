import * as T from 'three'
type Kind = 'frame' | 'skin' | 'soil' | 'garden' | 'steel' | 'light'
type Batch = {
  stage: number
  floor: number
  kind: Kind
  geometry: T.BufferGeometry
  material: T.MeshStandardMaterial
  matrices: T.Matrix4[]
}
export function building(type: string) {
  const root = new T.Group()
  const factory = type === 'factory',
    office = type === 'office'
  const cube = new T.BoxGeometry(),
    rod = new T.CylinderGeometry(0.5, 0.5, 1, 8),
    leaf = new T.IcosahedronGeometry(0.5, 1)
  const materials = new Map<string, T.MeshStandardMaterial>()
  const parts = new Map<string, Batch>()
  const textures: T.Texture[] = []
  function texture(brick: boolean) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')!
    let seed = 14
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    ctx.fillStyle = brick ? '#e3c2a6' : '#fff'
    ctx.fillRect(0, 0, 256, 256)
    if (brick)
      for (let y = 0; y < 16; y++)
        for (let x = -1; x < 5; x++) {
          ctx.fillStyle = 'hsl(18,46%,' + (42 + random() * 15) + '%)'
          ctx.fillRect(x * 64 + (y % 2) * 32, 16 * y, 62, 14)
        }
    for (let i = 0; i < 20000; i++) {
      ctx.fillStyle = 'rgba(80,48,29,' + random() * 0.12 + ')'
      ctx.fillRect(random() * 256, random() * 256, random() * (brick ? 3 : 12), 1)
    }
    const map = new T.CanvasTexture(canvas)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.colorSpace = T.SRGBColorSpace
    textures.push(map)
    return map
  }
  const masonry = texture(true),
    stone = texture(false)
  const concrete = '#aaa096',
    iron = '#55372c',
    sand = '#ecd7ae',
    white = '#f6ead7',
    wood = '#88502d',
    metal = '#302c28',
    glass = '#80abbd'
  let stage = 1,
    floor = 0,
    kind: Kind = 'soil'
  function layer(s: number, f: number, k: Kind = 'skin') {
    stage = s
    floor = f
    kind = k
  }
  function add(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    g: T.BufferGeometry = cube,
    rz = 0,
    ry = 0,
  ) {
    const key = color + kind
    if (!materials.has(key))
      materials.set(
        key,
        new T.MeshStandardMaterial({
          color: color === 'brick' ? 'white' : color,
          map: color === 'brick' ? masonry : [sand, white, concrete].includes(color) ? stone : null,
          metalness: color === metal || kind === 'steel' ? 0.52 : 0.035,
          roughness: color === glass ? 0.1 : 0.74,
          transparent: color === glass,
          opacity: color === glass ? 0.5 : 1,
          depthWrite: color !== glass,
        }),
      )
    const id = [key, stage, floor, g.id].join('-')
    if (!parts.has(id))
      parts.set(id, { stage, floor, kind, material: materials.get(key)!, geometry: g, matrices: [] })
    const transform = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)),
      new T.Vector3(w, h, d),
    )
    parts.get(id)!.matrices.push(transform)
  }
  // Recessed site and perimeter retained above the exposed footings.
  add('#926749', 0, -1.23, 0, 15, 0.38, 13)
  for (const sign of [-1, 1]) {
    add('#b78e65', sign * 6.72, -0.54, 0, 1.56, 1.05, 13)
    add('#b78e65', 0, -0.54, sign * 5.55, 11.9, 1.05, 1.9)
  }
  // Setting-out lines, survey stakes and stacked steel at the site edge.
  layer(1, 0, 'steel')
  for (const x of [-4.8, -1.6, 1.6, 4.8]) {
    for (const z of [-5.1, 5.1]) {
      add(wood, x, 0.22, z, 0.075, 0.5, 0.075)
      add('#f1cb57', x, 0.49, z, 0.09, 0.1, 0.09)
    }
    add('#f5d178', x, 0.43, 0, 0.024, 0.024, 10.2)
  }
  for (const z of [-3.6, 0, 3.6]) {
    for (const x of [-6.35, 6.35]) add(wood, x, 0.25, z, 0.075, 0.52, 0.075)
    add('#f5d178', 0, 0.44, z, 12.7, 0.024, 0.024)
  }
  for (let i = 0; i < 8; i++) add(metal, 6.3 + i * 0.085, 0.08, 0.7, 0.075, 0.075, 5.5)
  const xs = [-4.8, -1.6, 1.6, 4.8],
    zs = [-3.6, 0, 3.6]
  const rise = factory ? 4.05 : 3.35
  for (const x of xs)
    for (const z of zs) {
      layer(2, 0, 'frame')
      add(concrete, x, -0.86, z, 1.38, 0.34, 1.4)
      add(concrete, x, -0.32, z, 0.63, 0.78, 0.63)
      layer(2, 0, 'steel')
      for (let i = -3; i <= 3; i++) {
        add(iron, x + 0.17 * i, -0.66, z, 0.03, 0.035, 1.2)
        add(iron, x, -0.62, z + 0.17 * i, 1.2, 0.035, 0.03)
      }
      for (const a of [-1, 1])
        for (const b of [-1, 1]) add(iron, x + 0.14 * a, 0.24, z + 0.14 * b, 0.035, 1.5, 0.035, rod)
    }
  layer(3, 0, 'frame')
  for (const x of xs) add(concrete, x, 0.05, 0, 0.33, 0.35, 7.7)
  for (const z of zs) add(concrete, 0, 0.05, z, 10, 0.35, 0.33)
  for (let level = 1; level <= 2; level++) {
    const base = 0.36 + (level - 1) * rise,
      top = base + rise
    layer(3, level, 'frame')
    for (const x of xs)
      for (const z of zs) {
        add(concrete, x, base + rise / 2 - 0.12, z, 0.31, rise, 0.31)
        layer(3, level, 'steel')
        for (const sign of [-1, 1]) add(iron, x + sign * 0.08, top + 0.14, z, 0.032, 0.46, 0.032, rod)
        layer(3, level, 'frame')
      }
    for (const z of zs) add(concrete, 0, top - 0.23, z, 10, 0.44, 0.3)
    for (const x of xs) add(concrete, x, top - 0.23, 0, 0.3, 0.44, 7.52)
    layer(4, level, 'frame')
    add(concrete, 0, base - 0.11, 1.9, 10.35, 0.22, 4.1)
    add(concrete, 1.16, base - 0.11, -2.02, 8.03, 0.22, 3.76)
    if (level === 1) add(concrete, -4, base - 0.11, -2, 2.35, 0.22, 3.8)
    if (level === 2) add(white, 1, base - 0.12, 4.52, 8.9, 0.24, 1.3)
    for (let n = 0; n < 20; n++) {
      const side = n < 10 ? 0 : 1
      add(
        concrete,
        -4.47 + side,
        base + ((n + 0.5) * rise) / 20,
        -0.38 - (side ? 19 - n : n) * 0.29,
        0.97,
        rise / 20,
        0.31,
      )
    }
    add(concrete, -3.99, base + rise / 2, -3.33, 2, 0.15, 0.6)
    for (const step of [5, 6]) {
      layer(step, level)
      const wall = step === 5 ? 'brick' : factory ? '#adb8b8' : white
      const thick = step === 5 ? 0.23 : 0.34
      for (let bay = 0; bay < 3; bay++) {
        const x = -3.2 + 3.2 * bay
        for (const sign of [-1, 1]) {
          const z = sign * 3.6
          const solid = sign < 0 || (!office && bay === 0)
          const sill = solid ? 0.95 : 0.06,
            lintel = solid ? 0.68 : 0.42
          add(wall, x, base + sill / 2, z, 3.2, sill, thick)
          add(wall, x, top - lintel / 2, z, 3.2, lintel, thick)
          const jamb = solid ? 0.57 : 0.18
          for (const dir of [-1, 1])
            add(wall, x + dir * (1.6 - jamb / 2), base + rise / 2, z, jamb, rise, thick)
          if (step === 6) {
            layer(7, level)
            const pane = level === 1 && bay === 1 && sign > 0 && !office ? (factory ? metal : wood) : glass
            add(
              pane,
              x,
              base + sill + (rise - sill - lintel) / 2,
              z,
              3.2 - 2 * jamb,
              rise - sill - lintel,
              0.09,
            )
            for (const off of [-1, 0, 1])
              add(
                metal,
                x + off * (1.6 - jamb),
                base + sill + (rise - sill - lintel) / 2,
                z + 0.055 * sign,
                0.065,
                rise - sill - lintel,
                0.08,
              )
            layer(step, level)
          }
        }
      }
      for (const sign of [-1, 1]) {
        for (const z of [-1.8, 1.8]) {
          add(wall, 4.8 * sign, base + 0.45, z, thick, 0.9, 3.6)
          add(wall, 4.8 * sign, top - 0.3, z, thick, 0.6, 3.6)
          for (const dir of [-1, 1]) add(wall, 4.8 * sign, base + rise / 2, z + dir * 1.47, thick, rise, 0.68)
          if (step === 6) {
            layer(7, level)
            add(glass, 4.8 * sign, base + (rise + 0.3) / 2, z, 0.08, rise - 1.5, 2.25)
            add(metal, 4.8 * sign, base + rise / 2, z, 0.13, rise, 0.07)
            layer(step, level)
          }
        }
      }
      add(wall, -1.6, base + rise / 2, -1.45, thick, rise, 4.3)
    }
    layer(7, level)
    for (const x of xs) add(office ? metal : sand, x, base + rise / 2, 3.87, 0.39, rise, 0.34)
    for (const sign of [-1, 1]) add(sand, sign * 5, top - 0.07, 0, 0.28, 0.38, 8)
    add(white, 0.1, top - 0.1, 4.5, 10.7, 0.44, 1.55)
    add(wood, 0.1, top - 0.344, 4.49, 10.33, 0.055, 1.3)
    if (level === 2 && !factory) {
      add(glass, 1.24, base + 0.5, 5.07, 8.25, 1, 0.05)
      add(metal, 1.24, base + 1, 5.07, 8.3, 0.065, 0.07)
      for (let i = 0; i <= 6; i++) add(metal, -2.9 + i * 1.38, base + 0.5, 5.07, 0.04, 1, 0.05)
    }
    if (factory) {
      for (let i = 0; i < 20; i++) add(metal, -4.64 + 0.155 * i, base + rise / 2, 3.91, 0.07, rise, 0.12)
      if (level === 1)
        for (let i = 0; i < 18; i++) add('#697277', 0, base + 0.095 + i * 0.19, 3.78, 2.85, 0.17, 0.08)
    } else {
      const count = office ? 5 : 12
      for (let i = 0; i < count; i++)
        add(
          office ? metal : wood,
          -4.65 + (i * 2.75) / count,
          base + rise / 2,
          4.28,
          0.1,
          rise,
          0.38,
          cube,
          0,
          0.28,
        )
      if (!office) for (let i = 0; i < 10; i++) add(sand, -3.4, base + i * 0.32, 4.44, 2.73, 0.045, 0.07)
    }
    layer(7, level, 'light')
    for (let i = 0; i < 7; i++) add('#fff2bf', -4 + i * 1.35, top - 0.39, 4.67, 0.14, 0.05, 0.14, rod)
    for (let i = 0; i < 3; i++) add('#ffe9b6', -3.2 + 3.2 * i, base + rise / 2, 2.9, 2.7, rise - 0.6, 0.06)
  }
  const roof = 0.36 + 2 * rise
  layer(4, 3, 'frame')
  add(concrete, 0, roof, 0, 10.45, 0.22, 8)
  layer(6, 3)
  add('#b9bbb6', 0, roof + 0.15, 0, 10.4, 0.1, 8)
  layer(7, 3)
  for (const sign of [-1, 1]) {
    add(white, sign * 5.1, roof + 0.5, 0, 0.22, 0.68, 8)
    add(white, 0, roof + 0.5, sign * 3.92, 10.4, 0.68, 0.2)
  }
  add(sand, -3.47, roof + 1.17, -1.9, 2.9, 2.05, 3.65)
  add(metal, -3.6, roof + 2.22, -1.9, 3.4, 0.16, 4)
  add(wood, -3.65, roof + 1, 0.01, 1, 1.95, 0.1)
  if (!factory) {
    for (const x of [-0.3, 4.3]) for (const z of [-1, 2.85]) add(metal, x, roof + 1.26, z, 0.13, 2.35, 0.13)
    for (let i = 0; i < 14; i++) add(wood, -0.6 + i * 0.4, roof + 2.45, 0.9, 0.17, 0.22, 4.5)
  } else for (const x of [0, 1.6, 3.2]) add(metal, x, roof + 0.7, 0, 1.3, 1.3, 1.3, rod)
  layer(8, 0, 'garden')
  add('#80836a', 0, -0.06, 0, 14.95, 0.17, 12.9)
  add('#b2a08a', 0.3, 0.04, 5.08, 5.4, 0.09, 2.8)
  for (let i = 0; i < 3; i++) add(sand, 0, 0.1 + i * 0.1, 4.88 - i * 0.35, 3.4, 0.15, 0.38)
  for (const s of [-1, 1]) {
    add(sand, 7.23 * s, 0.61, 0, 0.22, 1.25, 12.85)
    add(sand, 4.96 * s, 0.61, 6.28, 4.6, 1.25, 0.25)
    for (const x of [2.65, 7.19]) add(white, x * s, 0.86, 6.27, 0.43, 1.8, 0.44)
    for (let i = 0; i < 16; i++)
      add(
        i % 2 ? '#425a32' : '#627545',
        s * (3.2 + i * 0.25),
        0.67,
        5.75,
        0.68,
        1.3 + (i % 4) * 0.15,
        0.8,
        leaf,
      )
    for (const z of [-4, 1, 4]) {
      add('#61432a', s * 6.14, 1.25, z, 0.17, 2.48, 0.17, rod)
      for (let i = 0; i < 8; i++)
        add(
          i % 2 ? '#53683b' : '#354927',
          s * 6.14 + Math.cos(i) * 0.57,
          2.3 + (i % 3) * 0.5,
          z + Math.sin(i) * 0.47,
          1.2,
          1.6,
          1.4,
          leaf,
          i,
        )
    }
  }
  add(sand, 0, 0.58, -6.32, 14.55, 1.22, 0.22)
  if (!factory) {
    layer(8, 2, 'garden')
    for (let i = 0; i < 26; i++) add('#60713c', 1.25 + i * 0.15, 3.94, 4.9, 0.37, 0.63, 0.38, leaf, i)
  }
  const batches = [...parts.values()].map((part) => {
    const mesh = new T.InstancedMesh(part.geometry, part.material, part.matrices.length)
    part.matrices.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
    return { ...part, mesh, base: part.material.color.clone() }
  })
  return {
    root,
    batches,
    dispose() {
      for (const b of batches) b.mesh.dispose()
      for (const g of [cube, rod, leaf, ...textures, ...materials.values()]) g.dispose()
    },
  }
}
