import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { FONT } from './clay'
import { makePerson } from './people'
import { cake, makeBadge, makeCounter, makeGrade, makeProducts, makeRobot, milk, watch } from './props'
import { springs } from './spring'

// The chapters of the story, in order. Landing.jsx uses the same order.
const [BELT, LEARN, ASK, TEST, GRADE, CUSTOMER, COURSES, TRAINERS, BADGES] = [0, 1, 2, 3, 4, 5, 6, 7, 8]

// Where the camera is and what it looks at, for wide screens and for phones
const SHOTS = [
  { wide: [[0.75, 3, 11.4], [0.75, 2.12, -0.6]], tall: [[0.5, 3, 15], [0.5, 1.7, -0.6]] },
  { wide: [[0, 1.9, 8.2], [0, 1.45, -1.6]], tall: [[0, 2, 11], [0, 1.5, -1.6]] },
  { wide: [[-0.3, 1.8, 6.1], [0, 1.36, -1.6]], tall: [[0.15, 2, 11], [0.15, 1.45, -1.6]] },
  { wide: [[2, 2.7, 10], [0.75, 2, -0.6]], tall: [[0.9, 2.2, 12.2], [0.35, 1.5, -0.6]] },
  { wide: [[-0.6, 2, 8.2], [0.08, 1.62, -1.6]], tall: [[0, 2.2, 14], [0, 1.75, -1.6]] },
  { wide: [[0, 1.8, 6], [0, 1.38, -1.6]], tall: [[0, 1.2, 11.4], [0, 0.5, -1.6]] },
  { wide: [[0, 1.9, 8.2], [0, 1.45, -1.6]], tall: [[0, 1.3, 13.5], [0, 0.1, -1.6]] },
  { wide: [[-0.2, 1.8, 6.6], [0.25, 1.4, -1.6]], tall: [[0.3, 1.6, 12.4], [0.3, 0.7, -1.6]] },
  { wide: [[0.1, 1.7, 7.7], [0.1, 1.3, -1.6]], tall: [[0, 2.1, 15.6], [0, 1.35, -1.6]] },
]

const REST = { turn: 0, lean: 0, squash: 0, yaw: 0, nod: 0, tilt: 0, mood: 0.6, open: 0, anger: 0, worry: 0, lookX: 0, lookY: 0, outL: 0.12, fwdL: 0, bendL: 0.25, waveL: 0, outR: 0.12, fwdR: 0, bendR: 0.25, waveR: 0 }
const BACK = -1.6 // the line where the people stand

const smooth = (from, to, value) => THREE.MathUtils.smoothstep(value, from, to)

// host: the element that gets the canvas
export async function createStage(host, { siteName, still, onScan }) {
  await Promise.all(['500', '800'].map((weight) => document.fonts.load(`${weight} 40px ${FONT}`))).catch(() => {})

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  host.append(renderer.domElement)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const light = new THREE.PMREMGenerator(renderer)
  scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  light.dispose()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60)

  const sun = new THREE.DirectionalLight('#fff3e4', 2.5)
  sun.position.set(-3.5, 7, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 22 })
  const rim = new THREE.DirectionalLight('#9cc0ff', 1.5)
  rim.position.set(5, 4, -5)
  const spot = new THREE.SpotLight('#ffffff', 0, 14, 0.42, 0.6, 1)
  spot.position.set(0.4, 7, 2)
  spot.target.position.set(0.3, 1, BACK)
  scene.add(sun, rim, spot, spot.target)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ opacity: 0.2 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  // The people
  const trainee = makePerson({ skin: '#c98a5e', hair: '#2a1a16', hairStyle: 'curly', shirt: '#ffffff', pants: '#34445d', apron: '#d62839', offset: 0 })
  const instructor = makePerson({ skin: '#f2be95', hair: '#8b93a3', hairStyle: 'bun', shirt: '#2563eb', pants: '#182230', apron: '#182230', glasses: '#182230', offset: 2 })
  const manager = makePerson({ skin: '#8a5a3c', hair: '#1a1414', hairStyle: 'quiff', shirt: '#34445d', pants: '#182230', tie: '#10b981', offset: 4 })
  const customers = [
    makePerson({ skin: '#f0b48c', hair: '#c9ced8', brow: '#8d95a3', hairStyle: 'sides', shirt: '#ffc233', pants: '#4a3b34', offset: 1 }),
    makePerson({ skin: '#e2a479', hair: '#5a2f1e', hairStyle: 'bob', shirt: '#ffffff', pants: '#182230', glasses: '#d62839', offset: 3 }),
    makePerson({ skin: '#a86e48', hair: '#20150f', hairStyle: 'bun', shirt: '#10b981', pants: '#34445d', offset: 5 }),
  ]
  const crew = [trainee, instructor, manager]
  const everyone = [...crew, ...customers]
  everyone.forEach((person) => {
    person.pose.x = 9
    person.pose.to({ x: 9, z: BACK })
    person.pose.z = BACK
    scene.add(person.object)
  })

  // What the customers hold. The tilt keeps it upright when the arm goes up.
  const give = (person, thing, scale, tilt, offset) => {
    thing.scale.setScalar(scale)
    thing.position.set(...offset)
    const holder = new THREE.Group()
    holder.rotation.x = tilt
    holder.add(thing)
    person.hands[1].add(holder)
  }
  give(customers[0], milk(), 0.62, 2, [0.02, -0.2, 0.16])
  give(customers[1], watch(), 0.9, 2.45, [0, -0.17, 0.13])
  give(customers[2], cake(), 0.72, 1.7, [0.3, 0.06, 0.1])

  // The things
  const counter = makeCounter(siteName)
  const products = makeProducts()
  const robot = makeRobot()
  const grade = makeGrade()
  scene.add(counter.object, robot.object, grade.paper, grade.stamp, ...products.map(({ object }) => object))
  const things = springs({ counter: 0.98, robotX: 1.7, robotY: 5, robotZ: BACK, robotTurn: 0, robotSize: 1, paper: 5, stamp: 5, ring: 0, shake: 0 }, { stiffness: 60, damping: 11 })
  const stamp = springs({ y: 6 }, { stiffness: 260, damping: 24 })

  const badges = [
    makeBadge('Employee', '#2563eb', ['Join courses', 'Watch short lessons', 'Take practical tests', 'Follow your progress']),
    makeBadge('Admin', '#d62839', ['Add courses and tests', 'Draft questions with AI', 'Grade real situations', 'Answer questions']),
    makeBadge('Admin', '#182230', ['Add employees', 'Follow every learner', 'Read the reports', 'Find what to improve']),
  ].map((badge, i) => {
    badge.swing = springs({ angle: 0, drop: 6 }, { stiffness: 22, damping: 1.5 })
    badge.person = crew[i]
    scene.add(badge.object)
    return badge
  })

  // What the page tells the stage
  const state = { progress: 0, active: -1, customer: 0, mood: 1, pointerX: 0, pointerY: 0, scanned: [], distance: 0, entered: 0 }
  let shown = 0
  let time = 0
  let tall = false
  let slow = 0
  const size = { width: 1, height: 1 }
  const at = new THREE.Vector3()
  const look = new THREE.Vector3()
  const part = new THREE.Vector3()

  const place = (person, x, pose = {}, z = BACK) => {
    if (Math.abs(person.pose.x - x) > 0.6) person.pose.push('y', 3.2) // a small jump on the way
    person.pose.to({ ...REST, x, z, ...pose })
  }
  const leave = (person, side = 1) => person.pose.to({ ...REST, x: 10 * side })

  // The place and the mood of everybody at the start of a chapter
  function direct(active) {
    state.entered = time
    const badgeGap = tall ? 1.27 : 1.56
    crew.forEach((person) => active !== BADGES && person !== trainee && leave(person, person === instructor ? -1 : 1))
    customers.forEach((person) => active !== CUSTOMER && leave(person))

    if (active === BELT) {
      place(trainee, 0.25, { mood: 1, outR: 0.25, outL: 0.2, fwdL: 0.5, bendL: 0.9 })
      place(instructor, -1.05, { mood: 0.9, turn: 0.25, outL: 0.3, fwdL: 0.7, bendL: 1 })
      things.to({ robotX: tall ? 1.35 : 2.35, robotY: tall ? 3.3 : 3, robotZ: -1.5, robotTurn: -0.45 })
    }
    if (active === LEARN) {
      place(trainee, 0, { mood: 0.8, open: 0, worry: 0.6, outL: 0.9, fwdL: 0.9, bendL: 0.8, outR: 0.9, fwdR: 0.9, bendR: 0.8 })
      things.to({ robotY: 6 })
    }
    if (active === ASK) {
      place(trainee, -0.62, { mood: 0.15, worry: 1, turn: 0.45, yaw: 0.25, tilt: -0.14, fwdR: 1.05, bendR: 1.75, outR: -0.2, lookX: 0.8, lookY: 0.5 })
      things.to({ robotX: tall ? 0.85 : 0.98, robotY: tall ? 2.5 : 2.15, robotZ: -1.1, robotTurn: -0.55 })
    }
    if (active === TEST) {
      place(trainee, 0.35, { mood: -0.5, worry: 1, fwdL: 1.2, bendL: 0.6, fwdR: 1.2, bendR: 0.6, nod: 0.12 })
      things.to({ robotY: 6 })
    }
    if (active === GRADE) {
      place(trainee, 1.62, { mood: 0.2, worry: 0.9, turn: -0.5, yaw: -0.2, outL: 0.5, bendL: 1.9, fwdL: 0.6, outR: 0.5, bendR: 1.9, fwdR: 0.6 })
      place(instructor, -1.6, { mood: 0.7, turn: 0.5, outL: 0.6, fwdL: 1.5, bendL: 0.4 })
      things.to({ robotY: 6 })
    }
    if (active === CUSTOMER) {
      leave(trainee, -1)
      greetCustomer()
      things.to({ robotY: 6 })
    }
    if (active === COURSES) {
      // The assistant robot chooses between the products
      leave(trainee, -1)
      things.to({ robotX: 0, robotY: 1.5, robotZ: BACK, robotTurn: 0 })
    }
    if (active === TRAINERS) {
      leave(trainee, -1)
      place(instructor, -0.35, { mood: 1, open: 0.7, outL: 2.2, fwdR: 0.5, bendR: 0.9 })
      place(manager, 1.25, { mood: 0.9, turn: -0.2, fwdL: 0.5, bendL: 0.9 }, BACK - 0.5)
      things.to({ robotY: 6 })
    }
    if (active === BADGES) {
      crew.forEach((person, i) => place(person, (i - 1) * badgeGap, { mood: 1, open: i === 0 ? 0.8 : 0, outL: 2.2, outR: i === 1 ? 2.2 : 0.3 }))
      things.to({ robotY: 6 })
      badges.forEach((badge, i) => badge.swing.push('angle', i % 2 ? -2.6 : 2.6))
    }
    things.to({ counter: [BELT, TEST].includes(active) ? 0.98 : -2.4, ring: [LEARN, COURSES].includes(active) ? 1 : 0, robotSize: active === COURSES ? 1.75 : 1, paper: active === GRADE ? 1.45 : 6.5 })
  }

  // mood: 0 = angry, 1 = waiting, 2 = happy
  const MOODS = [
    { mood: -1, anger: 1, open: 0.9, lean: 0.05, nod: 0.08 },
    { mood: -0.45, anger: 0.55, open: 0 },
    { mood: 1, anger: 0, open: 0.75, nod: -0.05 },
  ]
  const HOLD = [{ fwdR: 1.25, bendR: 0.75, outR: 0.35 }, { fwdR: 1.15, bendR: 1.3, outR: 0.1 }, { fwdR: 0.95, bendR: 0.75, outR: 0.15, fwdL: 0.95, bendL: 0.75, outL: 0.15 }]
  function greetCustomer() {
    customers.forEach((person, i) => {
      if (i !== state.customer) return leave(person, i < state.customer ? -1 : 1)
      const arms = state.mood === 0 && i !== 2 ? { outL: 1.2, bendL: 1.6, fwdL: 0.5 } : {}
      place(person, 0, { ...MOODS[state.mood], ...HOLD[i], ...arms })
    })
  }

  function moveProducts(delta, weights) {
    const visible = Math.max(weights[BELT], weights[TEST], weights[LEARN], weights[COURSES])
    const speed = still ? 0 : 0.95 + weights[TEST] * 3.4
    const gap = 2.15
    const loop = gap * products.length
    const step = speed * delta * (weights[BELT] + weights[TEST])
    state.distance += step
    counter.belt.offset.x = -(state.distance / 40) * 90 % 1

    products.forEach(({ object, skill }, i) => {
      const x = ((state.distance + i * gap + 5.4) % loop) - loop / 2
      const gate = counter.scannerX
      if (step && x >= gate && x - step < gate && weights[BELT] + weights[TEST] > 0.6) {
        counter.beamMaterial.opacity = 0.95
        const list = state.scanned
        state.scanned = list.length >= products.length ? [skill] : [...list, skill]
        counter.paperPicture.draw(state.scanned)
        onScan(state.active === BELT)
      }
      // On the belt, or in a ring around the new employee
      const angle = (i / products.length) * Math.PI * 2 + (still ? 0 : time * 0.45)
      const ringX = Math.cos(angle) * (tall ? 1.45 : 1.85)
      const ringY = 1.35 + Math.sin(angle) * 0.75 + Math.sin(time * 1.3 + i) * 0.07
      const ringZ = BACK + 0.35 + Math.sin(angle) * -1.25
      const mix = THREE.MathUtils.clamp(things.ring, 0, 1.1)
      object.position.set(THREE.MathUtils.lerp(x, ringX, mix), THREE.MathUtils.lerp(things.counter + 0.03, ringY, mix), THREE.MathUtils.lerp(0.2, ringZ, mix))
      object.rotation.set(Math.sin(time + i) * 0.25 * mix, 0.25 + (time * 0.5 + i) * mix, Math.cos(time * 0.8 + i) * 0.2 * mix)
      // Products at the two ends of the belt appear and disappear softly
      const edge = mix > 0.5 ? 1 : 1 - smooth(loop / 2 - 0.6, loop / 2, Math.abs(x))
      object.scale.setScalar(Math.max(0.001, edge * smooth(0.12, 0.5, visible) * 1.05))
    })
    counter.beamMaterial.opacity = Math.max(0.3, counter.beamMaterial.opacity - delta * 1.8)
    const length = 0.62 + state.scanned.length * 0.14
    counter.paper.position.y += (0.42 + length - 0.8 - counter.paper.position.y) * Math.min(1, delta * 9)
  }

  function animate() {
    const { active } = state
    const since = time - state.entered
    const wave = still ? 0 : Math.sin(time * 9) * 0.45

    if (active === BELT) {
      // Hello!
      const hello = since % 6 < 1.8
      trainee.pose.to({ outR: hello ? 2.2 : 0.25, waveR: hello ? wave : 0, open: hello ? 0.75 : 0, yaw: state.pointerX * 0.35, lookX: state.pointerX, lookY: state.pointerY })
      instructor.pose.to({ yaw: 0.15 + state.pointerX * 0.2, lookX: state.pointerX })
    }
    if (active === LEARN) {
      const angle = time * 0.45
      trainee.pose.to({ yaw: Math.cos(angle) * 0.5, lookX: Math.cos(angle), lookY: Math.sin(angle) * 0.8, tilt: Math.sin(time * 0.9) * 0.08 })
    }
    if (active === ASK) {
      // The answer arrives, and the new employee understands
      const knows = since > 1.9
      trainee.pose.to(knows ? { mood: 1, worry: 0, open: 0.6, outL: 2.2, waveL: 0.3, fwdR: 0.2, bendR: 0.4, outR: 0.3, tilt: 0.08 } : {})
    }
    if (active === TEST) trainee.pose.to({ yaw: Math.sin(time * 4.2) * 0.5, lookX: Math.sin(time * 4.2), outL: 0.35 + Math.sin(time * 7) * 0.25, outR: 0.35 - Math.sin(time * 7) * 0.25 })
    if (active === GRADE) {
      const hit = since > 1
      stamp.to({ y: hit ? 0.78 : 2.75 })
      if (hit && !state.stamped) {
        state.stamped = true
        setTimeout(() => {
          if (state.active !== GRADE) return
          grade.sheet.draw(true)
          things.push('shake', 1.6)
          crew.forEach((person) => person.pose.push('y', 2.6))
          trainee.pose.to({ mood: 1, worry: 0, open: 0.8, outL: 2.6, outR: 2.6, bendL: 0.3, bendR: 0.3, fwdL: 0, fwdR: 0 })
        }, 130)
      }
      if (since > 1.7) stamp.to({ y: 2.95 })
    } else {
      stamp.to({ y: 7 })
      if (state.stamped) {
        state.stamped = false
        grade.sheet.draw(false)
      }
    }
    if (active === CUSTOMER) {
      const person = customers[state.customer]
      const angry = state.mood === 0 && !still
      person.pose.to({ yaw: state.pointerX * 0.25 + (angry ? Math.sin(time * 17) * 0.09 : 0), lookX: state.pointerX * 0.6, waveL: angry ? Math.sin(time * 11) * 0.3 : 0 })
      if (state.mood === 2 && !still && person.pose.y < 0.01 && since % 1.1 < 0.05) person.pose.push('y', 2.2)
    }
    if (active === COURSES) things.to({ robotTurn: state.pointerX * 0.4 + Math.sin(time * 0.9) * 0.25 })
    if (active === TRAINERS) {
      instructor.pose.to({ waveL: wave, yaw: state.pointerX * 0.3, lookX: state.pointerX })
      manager.pose.to({ yaw: -0.15 + state.pointerX * 0.3, lookX: state.pointerX })
    }
    if (active === BADGES) crew.forEach((person, i) => person.pose.to({ waveL: wave * (i === 1 ? -1 : 1), waveR: i === 1 ? wave : 0, yaw: state.pointerX * 0.3, lookX: state.pointerX }))
  }

  function render(delta) {
    time += delta
    // On a weak computer the picture gets less sharp, but it stays smooth
    slow = delta > 0.03 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 45 && renderer.getPixelRatio() > 0.8) {
      slow = 0
      renderer.setPixelRatio(Math.max(0.8, renderer.getPixelRatio() * 0.75))
    }
    // The camera follows the scroll softly
    shown += (state.progress - shown) * (still ? 1 : 1 - Math.exp(-delta * 7))
    const weights = SHOTS.map((_, i) => 1 - smooth(0.28, 0.72, Math.abs(shown - i)))
    const total = weights.reduce((sum, weight) => sum + weight, 0)
    at.set(0, 0, 0)
    look.set(0, 0, 0)
    SHOTS.forEach((shot, i) => {
      const [from, to] = tall ? shot.tall : shot.wide
      at.addScaledVector(part.fromArray(from), weights[i] / total)
      look.addScaledVector(part.fromArray(to), weights[i] / total)
    })

    const active = Math.round(shown)
    if (active !== state.active) {
      state.active = active
      direct(active)
    }
    animate()
    things.step(delta)
    stamp.step(delta)
    everyone.forEach((person) => {
      person.step(delta, time)
      person.object.visible = Math.abs(person.pose.x) < 8.5
    })
    moveProducts(delta, weights)

    counter.object.position.y = things.counter
    counter.object.visible = things.counter > -2.2
    const hover = still ? 0 : Math.sin(time * 2.2) * 0.08
    robot.object.position.set(things.robotX, things.robotY + hover, things.robotZ)
    robot.object.rotation.set(Math.sin(time * 1.6) * 0.05, things.robotTurn, Math.sin(time * 1.3) * 0.07)
    robot.object.scale.setScalar(things.robotSize)
    robot.wings.forEach((wing, i) => { wing.rotation.z = Math.sin(time * 14) * 0.22 * (i ? 1 : -1) })
    const blink = time % 3.4 < 0.12 ? 0.1 : 1
    robot.eyes.forEach((eye) => { eye.scale.y = blink })
    robot.object.visible = things.robotY < 5.6

    grade.paper.position.set(0.02, things.paper, BACK + 0.75)
    grade.paper.rotation.set(-0.06, 0, -0.03)
    grade.paper.visible = things.paper < 5.5
    grade.stamp.position.set(0.05, stamp.y, BACK + 0.85)
    grade.stamp.rotation.set(Math.PI / 2 - smooth(1.4, 2.6, stamp.y) * 0.75, 0, -0.12)
    grade.stamp.position.z = BACK + 0.8 + smooth(0.9, 2.4, stamp.y) * 0.5
    grade.stamp.visible = stamp.y < 6

    badges.forEach((badge) => {
      const { swing, person, object } = badge
      swing.to({ angle: state.pointerX * 0.04, drop: 0 })
      swing.step(delta)
      const here = state.active === BADGES
      badge.down = (badge.down ?? 0) + ((here ? 1 : 0) - (badge.down ?? 0)) * Math.min(1, delta * 6)
      object.visible = badge.down > 0.02
      object.scale.setScalar(Math.max(0.001, badge.down) * 0.86)
      object.position.set(person.pose.x, person.pose.y + 1.34, person.pose.z + 0.52)
      object.rotation.z = swing.angle
    })

    // The test is dark, with one lamp
    const dark = weights[TEST] / total
    sun.intensity = 2.5 - dark * 2.2
    scene.environmentIntensity = 0.55 - dark * 0.42
    spot.intensity = dark * 110
    rim.intensity = 1.5 + dark * 1.5
    floor.material.opacity = 0.2 + dark * 0.3

    camera.position.copy(at)
    camera.position.x += state.pointerX * 0.28
    camera.position.y += state.pointerY * 0.12 + Math.sin(time * 50) * things.shake * 0.05
    camera.lookAt(look)
    renderer.render(scene, camera)
  }

  // Prepares the materials without freezing the page
  await renderer.compileAsync(scene, camera)

  return {
    render,
    resize(width, height) {
      const isTall = width / height < 0.95
      if (isTall !== tall) state.active = -1 // the people stand in other places
      tall = isTall
      if (size.width === 1) renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
      renderer.setSize(width, height, false)
      Object.assign(size, { width, height })
      camera.aspect = width / height
      // Keeps the scene beside the text on wide screens and under it on phones
      if (tall) camera.setViewOffset(width, height, 0, -height * 0.13, width, height)
      else camera.setViewOffset(width, height, -width * 0.19, 0, width, height)
      camera.updateProjectionMatrix()
    },
    setProgress: (value) => { state.progress = value },
    setPointer: (x, y) => Object.assign(state, { pointerX: x, pointerY: y }),
    setCustomer(customer, mood) {
      const changed = state.customer !== customer || state.mood !== mood
      Object.assign(state, { customer, mood })
      if (!changed || state.active !== CUSTOMER) return
      greetCustomer()
      if (mood === 2) customers[customer].pose.push('y', 3.4)
      if (mood === 0) customers[customer].pose.push('squash', 1.4)
    },
    // Where the head of the customer is on the screen, for the speech bubble
    customerHead() {
      part.set(customers[state.customer].pose.x, state.customer === 2 ? 2.68 : 2.42, BACK).project(camera)
      return { x: ((part.x + 1) / 2) * size.width, y: ((1 - part.y) / 2) * size.height }
    },
    dispose() {
      scene.traverse((object) => {
        object.geometry?.dispose()
        object.material?.map?.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
