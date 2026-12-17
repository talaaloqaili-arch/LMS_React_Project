import * as THREE from 'three'
import { ball, box, clay, FONT, gloss, group, mesh, picture, pill, ring, tube } from './clay'

const [INK, RED, BLUE, GREEN, WHITE] = ['#182230', '#d62839', '#2563eb', '#10b981', '#ffffff']

export function milk() {
  const roof = new THREE.CylinderGeometry(0.07, 0.36, 0.22, 4, 1)
  return group(
    box(0.5, 0.62, 0.5, 0.04, WHITE, { at: [0, 0.31, 0] }),
    box(0.515, 0.26, 0.515, 0.03, BLUE, { at: [0, 0.27, 0] }),
    mesh(roof, WHITE, { at: [0, 0.72, 0], turn: [0, Math.PI / 4, 0], scale: [1, 1, 1] }),
    box(0.5, 0.12, 0.07, 0.025, BLUE, { at: [0, 0.87, 0] }),
    ball(0.085, WHITE, { at: [0, 0.27, 0.25], scale: [1, 1.2, 0.3] }),
  )
}

const coffee = () => group(
  tube(0.27, 0.2, 0.62, WHITE, { at: [0, 0.31, 0] }),
  tube(0.262, 0.222, 0.3, RED, { at: [0, 0.31, 0], scale: [1.03, 1, 1.03] }),
  tube(0.29, 0.29, 0.08, INK, { at: [0, 0.65, 0] }),
  tube(0.23, 0.26, 0.08, INK, { at: [0, 0.72, 0] }),
  pill(0.018, 0.05, WHITE, { at: [0.1, 0.765, 0], turn: [Math.PI / 2, 0, 0] }),
)

const cash = () => group([0, 1, 2].map((i) => group(
  box(0.78, 0.1, 0.42, 0.035, i % 2 ? '#0c9a6b' : GREEN, { at: [i * 0.02, 0.06 + i * 0.105, 0], turn: [0, (i - 1) * 0.1, 0] }),
)),
tube(0.11, 0.11, 0.02, WHITE, { at: [0.04, 0.33, 0] }),
box(0.15, 0.37, 0.46, 0.03, WHITE, { at: [-0.05, 0.17, 0] }),
[0, 1, 2, 3].map((i) => tube(0.15, 0.15, 0.065, gloss('#ffc233'), { at: [0.5 + (i % 2) * 0.02, 0.035 + i * 0.07, 0.22] })),
tube(0.15, 0.15, 0.065, gloss('#ffc233'), { at: [0.36, 0.15, 0.38], turn: [1.25, 0, 0] }))

const burger = () => group(
  mesh(new THREE.SphereGeometry(0.36, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), '#e0994f', { at: [0, 0.34, 0], scale: [1, 0.95, 1] }),
  [[0, 0.67, 0.08], [0.15, 0.61, 0.12], [-0.16, 0.6, 0.1], [0.06, 0.6, 0.23], [-0.06, 0.64, -0.1]].map((at) => ball(0.022, '#fff3da', { at, scale: [1, 0.7, 1.5] })),
  ring(0.31, 0.06, GREEN, { at: [0, 0.31, 0], turn: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7] }),
  box(0.6, 0.03, 0.6, 0.012, '#ffc233', { at: [0, 0.28, 0], turn: [0, 0.5, 0] }),
  tube(0.35, 0.35, 0.11, '#6b3a26', { at: [0, 0.2, 0] }),
  tube(0.35, 0.31, 0.14, '#e0994f', { at: [0, 0.075, 0] }),
)

const parcel = () => group(
  box(0.78, 0.56, 0.6, 0.035, '#dca36c', { at: [0, 0.28, 0] }),
  box(0.16, 0.57, 0.61, 0.03, BLUE, { at: [0, 0.285, 0] }),
  box(0.2, 0.14, 0.02, 0.008, WHITE, { at: [0.25, 0.18, 0.305] }),
)

const shirt = () => group(
  [RED, WHITE, GREEN].map((color, i) => box(0.66 - i * 0.02, 0.15, 0.5, 0.07, color, { at: [0, 0.08 + i * 0.145, 0], turn: [0, (i - 1) * 0.07, 0] })),
  ring(0.1, 0.028, '#0a7d56', { at: [0, 0.445, 0.1], turn: [Math.PI / 2, 0, 0], scale: [1.2, 0.8, 1] }),
)

// Each product is linked to a topic. The topic is printed on the receipt.
export const makeProducts = () => [
  ['Reading a food label', milk()],
  ['Espresso drinks', coffee()],
  ['Fabrics and fit', shirt()],
  ['Cash payments', cash()],
  ['Restaurant orders', burger()],
  ['Returns and refunds', parcel()],
].map(([skill, object]) => ({ skill, object }))

export function cake() {
  return group(
    tube(0.42, 0.3, 0.05, WHITE, { at: [0, 0.03, 0] }),
    tube(0.31, 0.31, 0.16, '#8a4b2f', { at: [0, 0.13, 0] }),
    tube(0.31, 0.31, 0.12, '#ffe8ea', { at: [0, 0.26, 0] }),
    [0, 1, 2, 3, 4, 5].map((i) => ball(0.055, i % 2 ? RED : '#b9793f', { at: [Math.cos(i * 1.05) * 0.21, 0.35, Math.sin(i * 1.05) * 0.21] })),
  )
}

export const watch = () => group(
  tube(0.17, 0.17, 0.06, RED, { turn: [Math.PI / 2, 0, 0] }),
  tube(0.14, 0.14, 0.07, WHITE, { turn: [Math.PI / 2, 0, 0] }),
  box(0.02, 0.1, 0.02, 0.008, INK, { at: [0, 0.04, 0.045] }),
  box(0.08, 0.02, 0.02, 0.008, INK, { at: [0.03, 0, 0.045] }),
)

const SCANNER = 2.95

// The counter with the moving belt, the scanner and the receipt printer
export function makeCounter(siteName) {
  const belt = picture(64, 64, (ctx) => {
    ctx.fillStyle = '#2b384c'
    ctx.fillRect(0, 0, 64, 64)
    ctx.fillStyle = '#1c2636'
    ctx.fillRect(0, 0, 9, 64)
  })
  belt.wrapS = belt.wrapT = THREE.RepeatWrapping
  belt.repeat.set(90, 1)
  belt.draw()

  const beamMaterial = new THREE.MeshBasicMaterial({ color: '#ff2b44', transparent: true, opacity: 0.35, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide })
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), beamMaterial)
  beam.rotation.y = Math.PI / 2
  beam.position.y = 0.68
  const scanner = group(
    [-1, 1].map((side) => box(0.24, 1.4, 0.2, 0.09, BLUE, { at: [0, 0.68, 0.72 * side] })),
    box(0.3, 0.28, 1.68, 0.12, BLUE, { at: [0, 1.43, 0] }),
    box(0.2, 0.05, 1.2, 0.02, gloss(INK), { at: [0, 1.28, 0] }),
    [-0.14, 0, 0.14].map((z, i) => ball(0.035, gloss(i ? '#7fa5f7' : GREEN), { at: [0.15, 1.44, z + 0.5] })),
    beam,
  )
  scanner.position.set(SCANNER, 0, 0.2)

  // The receipt. The paper gets longer with every product.
  const LINES = 6
  const paperPicture = picture(512, 820, (ctx, w, h, skills = []) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 32) {
      ctx.clearRect(x, 0, 0, 0)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + 16, 18)
      ctx.lineTo(x + 32, 0)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.font = `800 58px ${FONT}`
    ctx.fillText(siteName, w / 2, 100)
    ctx.font = `500 30px ${FONT}`
    ctx.fillText('Trained this week', w / 2, 148)
    ctx.fillRect(36, 180, w - 72, 4)
    skills.forEach((skill, i) => {
      ctx.font = `600 33px ${FONT}`
      ctx.textAlign = 'left'
      ctx.fillText(skill, 36, 244 + i * 62)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#0a7d56'
      ctx.fillText('ok', w - 36, 244 + i * 62)
      ctx.fillStyle = INK
    })
    if (skills.length === LINES) {
      ctx.save()
      ctx.translate(w / 2, 700)
      ctx.rotate(-0.1)
      ctx.strokeStyle = ctx.fillStyle = GREEN
      ctx.lineWidth = 8
      ctx.strokeRect(-175, -55, 350, 92)
      ctx.textAlign = 'center'
      ctx.font = `850 60px ${FONT}`
      ctx.fillText('Floor ready', 0, 12)
      ctx.restore()
    }
  })
  paperPicture.draw()
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6, 1, 24), new THREE.MeshStandardMaterial({ map: paperPicture, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }))
  // The paper bends back at the top
  const points = paper.geometry.attributes.position
  for (let i = 0; i < points.count; i++) points.setZ(i, -((points.getY(i) + 0.8) ** 2) * 0.1)
  paper.geometry.computeVertexNormals()
  paper.castShadow = true
  const printer = group(
    box(1.3, 0.42, 0.72, 0.1, INK, { at: [0, 0.21, 0.16] }),
    box(1.12, 0.05, 0.12, 0.02, gloss('#05080d'), { at: [0, 0.42, 0.06] }),
    [GREEN, '#3a4b66', '#3a4b66'].map((color, i) => ball(0.04, gloss(color), { at: [0.3 + i * 0.12, 0.22, 0.52] })),
  )
  const cover = group(paper)
  printer.add(cover)
  printer.position.set(1.55, 0, -0.66)

  const object = group(
    box(40, 3, 2.1, 0.06, INK, { at: [0, -1.55, 0] }),
    box(40, 0.1, 2.16, 0.045, '#f1f5fa', { at: [0, -0.06, 0] }),
    mesh(new THREE.BoxGeometry(40, 0.05, 1.12), clay('#ffffff', { map: belt, roughness: 0.8, clearcoat: 0, bumpScale: 0 }), { at: [0, 0.005, 0.2] }),
    scanner, printer,
  )
  return { object, belt, beamMaterial, scanner, paper, paperPicture, scannerX: SCANNER }
}

// "Beep", the AI assistant: a small scanner that flies
export function makeRobot() {
  const eyes = [-1, 1].map((side) => pill(0.042, 0.07, new THREE.MeshBasicMaterial({ color: '#5ff5c2' }), { at: [0.13 * side, 0.02, 0.345], shadow: false }))
  const smile = mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#5ff5c2' }), { at: [0, -0.08, 0.345], turn: [0, 0, Math.PI], shadow: false })
  const light = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#ff4d63', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }))
  light.position.y = -0.95
  const wings = [-1, 1].map((side) => {
    const wing = group(box(0.1, 0.3, 0.24, 0.045, RED, { at: [0.07 * side, 0, 0] }))
    wing.position.set(0.45 * side, 0, 0)
    return wing
  })
  const object = group(
    box(0.9, 0.68, 0.62, 0.24, gloss(WHITE)),
    box(0.68, 0.44, 0.1, 0.16, gloss(INK), { at: [0, 0, 0.285], scale: [1, 1, 1] }),
    eyes, smile, wings,
    tube(0.18, 0.12, 0.24, RED, { at: [0, -0.4, 0] }),
    pill(0.016, 0.16, INK, { at: [0, 0.42, 0] }), ball(0.06, gloss(RED), { at: [0, 0.55, 0] }),
    light,
  )
  return { object, eyes, light, wings }
}

// The big answer sheet and the stamp of the instructor
export function makeGrade() {
  const sheet = picture(768, 1000, (ctx, w, h, stamped) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = INK
    ctx.font = `800 58px ${FONT}`
    ctx.fillText('The wrong change', 60, 110)
    ctx.font = `500 36px ${FONT}`
    ctx.fillStyle = '#34445d'
    const answer = ['I say sorry and I listen. Then I', 'count the change again with', 'the customer, and I ask a', 'colleague to open the next till.']
    answer.forEach((line, i) => ctx.fillText(line, 60, 200 + i * 56))
    ctx.fillStyle = '#e8effd'
    ctx.fillRect(60, 470, w - 120, 150)
    ctx.fillStyle = BLUE
    ctx.font = `700 34px ${FONT}`
    ctx.fillText('Feedback', 90, 525)
    ctx.fillStyle = INK
    ctx.font = `500 34px ${FONT}`
    ctx.fillText('Calm and clear. Well done.', 90, 580)
    if (!stamped) return
    ctx.translate(w / 2, 800)
    ctx.rotate(-0.12)
    ctx.strokeStyle = ctx.fillStyle = RED
    ctx.lineWidth = 14
    ctx.strokeRect(-190, -105, 380, 200)
    ctx.textAlign = 'center'
    ctx.font = `860 150px ${FONT}`
    ctx.fillText('4/5', 0, 48)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.textAlign = 'left'
  })
  sheet.draw(false)
  const paper = group(
    box(1.85, 2.4, 0.07, 0.03, WHITE),
    mesh(new THREE.PlaneGeometry(1.76, 2.3), new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.85 }), { at: [0, 0, 0.037], shadow: false }),
  )
  const stamp = group(
    box(0.98, 0.16, 0.58, 0.05, INK, { at: [0, 0.08, 0] }),
    box(0.9, 0.04, 0.5, 0.015, RED, { at: [0, -0.01, 0] }),
    tube(0.11, 0.2, 0.42, RED, { at: [0, 0.34, 0] }),
    ball(0.21, RED, { at: [0, 0.64, 0] }),
  )
  return { paper, stamp, sheet }
}

// A staff badge on a strap. Its point zero is the neck, so it can swing.
export function makeBadge(name, color, duties) {
  const front = picture(720, 900, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, 170)
    ctx.fillStyle = INK
    ctx.font = `850 112px ${FONT}`
    ctx.fillText(name, 52, 310)
    ctx.font = `560 45px ${FONT}`
    duties.forEach((duty, i) => ctx.fillText(duty, 54, 400 + i * 76))
    // Barcode
    for (let x = 54, i = 0; x < w - 60; i++) {
      const bar = [5, 9, 4, 13, 6, 4, 10][i % 7]
      ctx.fillRect(x, 725, bar, 110)
      x += bar + [7, 5, 9, 6][i % 4]
    }
  })
  front.draw()
  const object = group(
    [-1, 1].map((side) => box(0.09, 0.5, 0.025, 0.01, color, { at: [0.14 * side, -0.12, 0.02], turn: [0, 0, 0.62 * -side] })),
    box(0.16, 0.16, 0.05, 0.02, gloss('#9aa7b8'), { at: [0, -0.34, 0.04] }),
    box(1.34, 1.66, 0.07, 0.034, WHITE, { at: [0, -1.2, 0.04] }),
    mesh(new THREE.PlaneGeometry(1.26, 1.575), new THREE.MeshPhysicalMaterial({ map: front, roughness: 0.35, clearcoat: 0.6 }), { at: [0, -1.2, 0.078], shadow: false }),
    box(0.3, 0.07, 0.03, 0.014, INK, { at: [0, -0.5, 0.07] }),
  )
  return { object, front }
}
