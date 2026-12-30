import * as T from 'three'
import { building } from './building'

export function start(section: HTMLElement) {
  const get = <E extends HTMLElement>(selector: string) => section.querySelector<E>(selector)!
  const canvas = get<HTMLCanvasElement>('canvas'),
    panel = get('.viewer'),
    slider = get<HTMLInputElement>('input')
  const type = get<HTMLSelectElement>('#type'),
    floor = get<HTMLSelectElement>('#floor'),
    mode = get<HTMLSelectElement>('#mode')
  const steps = Array.from(section.querySelectorAll('details'))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const low = navigator.hardwareConcurrency < 5 || innerWidth < 680
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !low })
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.65))
  renderer.shadowMap.enabled = !low
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 180)
  const ambient = new T.HemisphereLight(0xfff5eb, 0xc9b798, 1.7)
  const sun = new T.DirectionalLight(0xffe4c3, 2.5)
  sun.position.set(10, 19, 12)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 16, bottom: -14, far: 60 })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.028
  scene.add(ambient, sun)
  let model = building(type.value)
  scene.add(model.root)
  let angle = 0.57,
    elevation = 0.42,
    zoom = 1,
    exploded = false,
    night = false,
    stage = 8,
    manual = false,
    visible = false,
    raf = 0
  let timer = 0,
    playing = false
  const clamp = T.MathUtils.clamp
  const play = get('[data-cmd="play"]')
  function stop() {
    window.clearInterval(timer)
    playing = false
    play.textContent = 'Play'
  }
  function draw() {
    raf = 0
    if (!visible || document.hidden) return
    const selected = Number(floor.value)
    const target =
      selected === -1
        ? stage < 3
          ? -0.35
          : exploded
            ? 6
            : 3.3
        : selected === 0
          ? 0
          : (selected - 0.5) * (type.value === 'factory' ? 4 : 3.35) + (exploded ? selected * 2.3 : 0)
    const radius = ((selected === -1 && exploded ? 39 : 33) * Math.max(1, 1.1 / camera.aspect)) / zoom
    camera.position.set(
      radius * Math.sin(angle) * Math.cos(elevation),
      target + radius * Math.sin(elevation),
      radius * Math.cos(angle) * Math.cos(elevation),
    )
    camera.lookAt(0, target, 0)
    renderer.render(scene, camera)
  }
  function request() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw)
  }
  function update() {
    const single = Number(floor.value),
      xray = mode.value === 'xray',
      wire = mode.value === 'wire'
    get('.stage').style.background = wire
      ? '#12314a'
      : night
        ? 'radial-gradient(#354058,#111627)'
        : 'radial-gradient(ellipse at 48% 70%,#c5ae91,#7b7166 62%,#51483e)'
    ambient.intensity = night ? 0.46 : 1.7
    sun.intensity = night ? 0.52 : 2.5
    model.batches.forEach(({ material, mesh, stage: s, floor: f, kind, base }) => {
      mesh.visible =
        s <= stage &&
        (single < 0 || f === single) &&
        !(s === 5 && stage >= 6) &&
        !(kind === 'steel' && stage >= 4 && !xray) &&
        !(kind === 'soil' && single === 0)
      if (xray && kind === 'garden') mesh.visible = false
      mesh.position.y = exploded ? f * 2.3 : 0
      const fade = xray && (kind === 'skin' || kind === 'light' || kind === 'soil')
      const glass = base.getHex() === 0x80abbd
      material.color.copy(base)
      if (wire) material.color.set(0xa9dfff)
      if (xray && kind === 'frame') material.color.set(0xffc372)
      material.emissive.set(kind === 'light' && night && !xray ? 0xffa542 : wire ? 0x224878 : 0)
      material.wireframe = wire
      const opacity = fade ? 0.085 : glass ? 0.5 : 1
      if (material.transparent !== opacity < 1) {
        material.transparent = opacity < 1
        material.needsUpdate = true
      }
      material.opacity = opacity
      material.depthWrite = opacity === 1
      mesh.castShadow = !fade
    })
    for (const [name, value] of [
      ['night', night],
      ['explode', exploded],
    ] as const)
      get('[data-cmd="' + name + '"]').setAttribute('aria-pressed', String(value))
    slider.value = String(stage)
    get('.timeline span').textContent = '0' + stage + ' / 08'
    steps[stage - 1].open = true
    request()
  }
  function advance(n: number, orbit = false) {
    if (n === stage && !orbit) return
    stage = n
    if (orbit && !reduce) {
      angle = 0.48 + (8 - n) * 0.19
      elevation = 0.38 + (8 - n) * 0.064
    }
    update()
  }
  function take(action: string) {
    manual = true
    stop()
    window.omjiTrack?.('model_interaction', { action })
  }
  function timeline(n: number, orbit = false) {
    floor.value = '-1'
    stage = 0
    advance(n, orbit)
  }
  steps.forEach(
    (d, i) =>
      (d.querySelector('summary')!.onclick = (e) => {
        e.preventDefault()
        take('stage')
        timeline(i + 1, true)
      }),
  )
  slider.oninput = () => {
    manual = true
    stop()
    timeline(Number(slider.value), true)
  }
  slider.onchange = () => take('slider')
  for (const input of [type, mode, floor])
    input.onchange = () => {
      take(input.id)
      if (input === type) {
        scene.remove(model.root)
        model.dispose()
        model = building(type.value)
        scene.add(model.root)
      }
      if (input === floor && floor.value !== '-1') {
        stage = 8
        exploded = false
      }
      update()
    }
  function adjust(factor: number) {
    zoom = clamp(zoom * factor, 0.6, 3.6)
    request()
  }
  function closeFull() {
    panel.classList.remove('expanded')
    document.body.style.overflow = ''
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('expanded')) closeFull()
  })
  section.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach(
    (btn) =>
      (btn.onclick = async () => {
        const cmd = btn.dataset.cmd!,
          wasPlaying = playing
        take(cmd)
        if (cmd === 'in') adjust(1.22)
        if (cmd === 'out') adjust(1 / 1.22)
        if (cmd === 'night') night = !night
        if (cmd === 'explode') {
          exploded = !exploded
          floor.value = '-1'
          if (stage < 3) stage = 8
        }
        if (cmd === 'reset') {
          angle = 0.57
          elevation = 0.42
          zoom = 1
          floor.value = '-1'
          mode.value = 'solid'
          stage = 8
          night = exploded = false
        }
        if (cmd === 'full') {
          if (document.fullscreenElement) await document.exitFullscreen()
          else if (panel.classList.contains('expanded')) closeFull()
          else
            try {
              await panel.requestFullscreen()
            } catch {
              panel.classList.add('expanded')
              document.body.style.overflow = 'hidden'
            }
        }
        if (cmd === 'play' && !wasPlaying) {
          playing = true
          play.textContent = 'Pause'
          timeline(stage === 8 ? 1 : stage, true)
          timer = window.setInterval(() => {
            advance(stage + 1, true)
            if (stage >= 8) stop()
          }, 1850)
        }
        update()
      }),
  )
  const pointers = new Map<number, { x: number; y: number }>()
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    take('orbit')
  }
  canvas.onpointermove = (e) => {
    const p = pointers.get(e.pointerId)
    if (!p) return
    const other = [...pointers.values()].find((x) => x !== p)
    if (other)
      adjust(
        Math.hypot(e.clientX - other.x, e.clientY - other.y) /
          Math.max(1, Math.hypot(p.x - other.x, p.y - other.y)),
      )
    else {
      angle -= (e.clientX - p.x) * 0.009
      elevation = clamp(elevation + (e.clientY - p.y) * 0.007, 0.03, 1.45)
    }
    p.x = e.clientX
    p.y = e.clientY
    request()
  }
  canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId)
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-'].includes(e.key)) return
    e.preventDefault()
    take('keyboard')
    if (e.key === 'ArrowLeft') angle -= 0.16
    else if (e.key === 'ArrowRight') angle += 0.16
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
      elevation = clamp(elevation + (e.key === 'ArrowUp' ? 0.1 : -0.1), 0.03, 1.45)
    else adjust(e.key === '-' ? 0.85 : 1.15)
    request()
  }
  function scroll() {
    if (reduce || manual || !visible || document.fullscreenElement || panel.classList.contains('expanded'))
      return
    const box = section.getBoundingClientRect()
    const pinned = get('.studio').offsetHeight < innerHeight - 112 && innerWidth > 1000 && innerHeight >= 870
    const progress = pinned
      ? (130 - box.top) / Math.max(1, box.height - innerHeight + 70)
      : (innerHeight - panel.getBoundingClientRect().top - 80) / (innerHeight * 0.75)
    advance(clamp(Math.floor(progress * 8) + 1, 1, 8), true)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    request()
  }
  new IntersectionObserver(([entry]) =>
    document.body.classList.toggle('viewer-active', entry.isIntersecting),
  ).observe(panel)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) {
      stop()
      manual = false
    } else {
      scroll()
      request()
    }
  })
  section
    .querySelectorAll<HTMLElement>('.toolbar,.timeline,.tools,canvas')
    .forEach((el) => (el.hidden = false))
  get('.still').hidden = true
  get('.hint').textContent = 'Drag to orbit · Pinch or use + / −'
  section.classList.add('ready')
  intersection.observe(panel)
  new ResizeObserver(resize).observe(canvas)
  addEventListener('scroll', scroll, { passive: true })
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : request()))
  canvas.addEventListener('webglcontextlost', () => {
    stop()
    visible = false
    intersection.disconnect()
    steps.forEach((d) => (d.querySelector('summary')!.onclick = null))
  })
  resize()
  update()
}
