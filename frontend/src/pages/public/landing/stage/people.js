import * as THREE from 'three'
import { ball, box, clay, gloss, group, mesh, pill, ring, tube } from './clay'
import { springs } from './spring'

const INK = '#182230'

// The side line of the body, from the hips to the neck
const BODY = [[0, 0.4], [0.36, 0.4], [0.45, 0.5], [0.47, 0.68], [0.43, 0.92], [0.35, 1.14], [0.24, 1.28], [0.13, 1.34], [0, 1.34]]
function bodyShape(extra = 0, from = 0, size = Math.PI * 2, cut = 0) {
  const curve = new THREE.CatmullRomCurve3(BODY.slice(cut, BODY.length - cut).map(([x, y]) => new THREE.Vector3(x + extra, y, 0)))
  const points = curve.getPoints(40).map((point) => new THREE.Vector2(Math.max(0, point.x), point.y))
  return new THREE.LatheGeometry(points, 56, from, size)
}

// Hair made of many small balls of clay
function curls(color, list) {
  return list.map(([x, y, z, size]) => ball(size, color, { at: [x, y, z] }))
}

const HAIR = {
  curly: (color) => {
    const list = []
    for (let row = 0; row < 4; row++) {
      const count = [1, 7, 11, 12][row]
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + row * 0.4
        const down = [0, 0.5, 0.95, 1.35][row]
        const [x, y, z] = [Math.sin(down) * Math.cos(angle) * 0.5, Math.cos(down) * 0.52, Math.sin(down) * Math.sin(angle) * 0.5]
        if (row === 3 && z > 0.05) continue
        if (row === 2 && z > 0.34) continue
        list.push([x, y + 0.04, z, 0.17 + ((i * 7) % 3) * 0.015])
      }
    }
    return curls(color, list)
  },
  bun: (color) => [
    mesh(new THREE.SphereGeometry(0.535, 40, 28, 0, Math.PI * 2, 0, 1.5), color, { turn: [-0.5, 0, 0] }),
    ball(0.21, color, { at: [0, 0.62, -0.14] }),
    ring(0.13, 0.045, '#d62839', { at: [0, 0.49, -0.12], turn: [1.4, 0, 0] }),
  ],
  sides: (color) => curls(color, [-1, 1].flatMap((s) => [[0.46 * s, 0.06, -0.08, 0.13], [0.44 * s, 0.2, -0.14, 0.12], [0.4 * s, 0.02, -0.24, 0.14], [0.28 * s, 0.06, -0.4, 0.14], [0.1 * s, 0.1, -0.46, 0.14]])),
  bob: (color) => [
    mesh(new THREE.SphereGeometry(0.56, 40, 28, 0, Math.PI * 2, 0, 1.45), color, { turn: [-0.42, 0, 0] }),
    ...[-1, 1].map((s) => pill(0.15, 0.3, color, { at: [0.44 * s, -0.08, -0.08], turn: [0, 0, 0.08 * s] })),
    ball(0.44, color, { at: [0, -0.06, -0.2] }),
  ],
  quiff: (color) => [
    mesh(new THREE.SphereGeometry(0.53, 40, 28, 0, Math.PI * 2, 0, 1.4), color, { turn: [-0.5, 0, 0] }),
    pill(0.16, 0.4, color, { at: [0.04, 0.47, 0.2], turn: [0, 0.15, 1.45] }),
    pill(0.12, 0.28, color, { at: [-0.06, 0.6, 0.06], turn: [0, 0.2, 1.35] }),
  ],
}

// The mouth is a line that bends with the mood: -1 is angry and 1 is happy
function mouthShape(mood) {
  const bend = mood * 0.075
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.13, bend, 0), new THREE.Vector3(0, -bend * 1.3, 0.035), new THREE.Vector3(0.13, bend, 0))
  return new THREE.TubeGeometry(curve, 18, 0.021, 10)
}

function makeArm(side, look) {
  const hand = group(
    ball(0.115, look.skin, { scale: [1, 1.1, 0.85] }),
    pill(0.038, 0.07, look.skin, { at: [-0.085 * side, 0.02, 0.05], turn: [0.3, 0, 0.8 * side] }),
  )
  hand.position.y = -0.35
  const elbow = group(pill(0.082, 0.22, look.skin, { at: [0, -0.16, 0] }), hand)
  elbow.position.y = -0.3
  const arm = group(pill(0.115, 0.2, look.shirt, { at: [0, -0.13, 0] }), ring(0.095, 0.028, look.shirt, { at: [0, -0.27, 0], turn: [Math.PI / 2, 0, 0] }), elbow)
  arm.position.set(0.37 * side, 1.16, 0)
  return { arm, elbow, hand }
}

// look: { skin, hair, hairStyle, shirt, pants, apron, glasses, tie, height }
export function makePerson(look) {
  const left = makeArm(1, look)
  const right = makeArm(-1, look)

  // Face
  const eyes = [-1, 1].map((side) => {
    const pupil = ball(0.052, gloss(INK), { at: [0, 0, 0.074], scale: [1, 1.12, 0.6], shadow: false })
    const shine = ball(0.015, gloss('#ffffff'), { at: [0.018, 0.024, 0.104], shadow: false })
    const eye = group(ball(0.107, gloss('#ffffff'), { scale: [1, 1.15, 0.7], shadow: false }), pupil, shine)
    eye.position.set(0.165 * side, 0.06, 0.425)
    eye.rotation.y = 0.22 * side
    return eye
  })
  const brows = [-1, 1].map((side) => {
    const brow = pill(0.033, 0.13, look.brow ?? look.hair, { turn: [0, 0, Math.PI / 2], shadow: false })
    const holder = group(brow)
    holder.position.set(0.17 * side, 0.25, 0.465)
    return holder
  })
  const mouth = mesh(mouthShape(0.6), clay('#7a2430', { bumpScale: 0 }), { at: [0, -0.215, 0.452], shadow: false })
  const open = group(
    ball(0.1, clay('#5c1622', { bumpScale: 0 }), { scale: [1, 1, 0.4], shadow: false }),
    ball(0.06, '#e8707c', { at: [0, -0.045, 0.02], scale: [1, 0.6, 0.5], shadow: false }),
  )
  open.position.set(0, -0.225, 0.44)
  // A big smile: the lower half of a ball
  const laugh = group(
    mesh(new THREE.SphereGeometry(0.14, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), clay('#5c1622', { bumpScale: 0, side: THREE.DoubleSide }), { scale: [1, 1, 0.4], shadow: false }),
    box(0.23, 0.035, 0.05, 0.015, gloss('#ffffff'), { at: [0, -0.012, 0.028], shadow: false }),
    ball(0.07, '#e8707c', { at: [0, -0.095, 0.018], scale: [1, 0.5, 0.45], shadow: false }),
  )
  laugh.position.set(0, -0.16, 0.45)

  const cheeks = [-1, 1].map((side) => ball(0.075, clay('#ee8d80', { transparent: true, opacity: 0.55, bumpScale: 0 }), { at: [0.29 * side, -0.1, 0.385], scale: [1, 0.8, 0.3], turn: [0, 0.6 * side, 0], shadow: false }))
  const glasses = look.glasses && group(
    [-1, 1].map((side) => ring(0.145, 0.02, gloss(look.glasses), { at: [0.17 * side, 0.06, 0.505], turn: [0, 0.18 * side, 0] })),
    pill(0.016, 0.05, gloss(look.glasses), { at: [0, 0.08, 0.53], turn: [0, 0, Math.PI / 2] }),
  )

  const head = group(
    ball(0.5, look.skin, { scale: [1, 1.02, 0.95] }),
    [-1, 1].map((side) => ball(0.115, look.skin, { at: [0.49 * side, -0.01, 0], scale: [0.6, 1, 0.8] })),
    ball(0.082, look.skin, { at: [0, -0.06, 0.49], scale: [1, 0.9, 0.9] }),
    eyes, brows, mouth, open, laugh, cheeks, glasses, HAIR[look.hairStyle](look.hair),
  )
  const neck = group(head)
  neck.position.y = 1.34
  head.position.y = 0.44

  // Clothes
  const body = group(
    mesh(bodyShape(), look.shirt),
    tube(0.12, 0.14, 0.16, look.skin, { at: [0, 1.36, 0] }),
    ring(0.145, 0.035, look.shirt, { at: [0, 1.31, 0], turn: [Math.PI / 2, 0, 0] }),
    look.apron && [
      mesh(bodyShape(0.025, -1.15, 2.3, 1), clay(look.apron, { side: THREE.DoubleSide })),
      box(0.3, 0.17, 0.05, 0.024, look.apron, { at: [0, 0.64, 0.49] }),
      pill(0.018, 0.2, '#ffffff', { at: [0, 0.735, 0.505], turn: [0, 0, Math.PI / 2] }),
    ],
    look.tie && [
      box(0.1, 0.09, 0.07, 0.03, look.tie, { at: [0, 1.22, 0.27], turn: [-0.5, 0, 0] }),
      box(0.12, 0.42, 0.04, 0.02, look.tie, { at: [0, 0.97, 0.405], turn: [-0.22, 0, 0] }),
    ],
    left.arm, right.arm, neck,
  )
  const legs = [-1, 1].map((side) => group(
    pill(0.135, 0.2, look.pants, { at: [0.19 * side, 0.3, 0] }),
    ball(0.16, look.shoes ?? INK, { at: [0.2 * side, 0.085, 0.07], scale: [0.9, 0.58, 1.35] }),
  ))
  const person = group(body, legs)

  // Every number that the director of the scene can change
  const pose = springs({
    x: 0, y: 0, z: 0, turn: 0, lean: 0, squash: 0,
    yaw: 0, nod: 0, tilt: 0, mood: 0.6, open: 0, anger: 0, worry: 0, lookX: 0, lookY: 0,
    outL: 0.12, fwdL: 0, bendL: 0.25, waveL: 0, outR: 0.12, fwdR: 0, bendR: 0.25, waveR: 0,
  }, { stiffness: 85, damping: 11 })
  let drawnMood = null
  let nextBlink = 1 + Math.random() * 3

  const step = (delta, time) => {
    pose.step(delta)
    person.position.set(pose.x, pose.y, pose.z)
    person.rotation.y = pose.turn
    const breath = Math.sin(time * 2.1 + (look.offset ?? 0)) * 0.008
    const squash = pose.squash + breath
    body.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5)
    body.rotation.z = pose.lean
    neck.rotation.set(pose.nod, pose.yaw, pose.tilt)

    for (const [{ arm, elbow }, side, out, fwd, bend, wave] of [[left, 1, pose.outL, pose.fwdL, pose.bendL, pose.waveL], [right, -1, pose.outR, pose.fwdR, pose.bendR, pose.waveR]]) {
      arm.rotation.set(-fwd, 0, out * side)
      elbow.rotation.set(-bend, 0, wave * side)
    }

    // Eyes follow the look and blink
    if (time > nextBlink) nextBlink = time + 2 + Math.random() * 3.5
    const blink = nextBlink - time < 0.13 ? 0.08 : 1
    eyes.forEach((eye, i) => {
      eye.scale.y = blink * (1 + pose.worry * 0.12)
      const [, pupil, shine] = eye.children
      pupil.position.x = THREE.MathUtils.clamp(pose.lookX, -1, 1) * 0.038
      pupil.position.y = THREE.MathUtils.clamp(pose.lookY, -1, 1) * 0.04
      shine.position.x = pupil.position.x + 0.018
      shine.position.y = pupil.position.y + 0.024
      const side = i ? 1 : -1
      brows[i].position.y = 0.25 - pose.anger * 0.07 + pose.worry * 0.05
      brows[i].rotation.z = (pose.anger * 0.5 - pose.worry * 0.4) * side
    })
    if (drawnMood === null || Math.abs(pose.mood - drawnMood) > 0.03) {
      drawnMood = pose.mood
      mouth.geometry.dispose()
      mouth.geometry = mouthShape(drawnMood)
    }
    open.scale.setScalar(Math.max(0.001, pose.open))
    laugh.scale.setScalar(Math.max(0.001, Math.min(1.1, pose.open * 1.3)))
    laugh.visible = pose.open > 0.08 && pose.mood > 0.3
    open.visible = pose.open > 0.08 && !laugh.visible
    mouth.visible = !open.visible && !laugh.visible
  }

  return { object: person, body, head, pose, step, hands: [left.hand, right.hand] }
}
