import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// The building blocks of the 3D scene. Everything looks like it is made of clay.

let bumps = null
// A grey picture with soft spots. It gives the clay its small finger marks.
function clayBumps() {
  if (bumps) return bumps
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 260; i++) {
    const [x, y, size] = [Math.random() * 256, Math.random() * 256, 8 + Math.random() * 26]
    const spot = ctx.createRadialGradient(x, y, 0, x, y, size)
    const tone = Math.random() > 0.5 ? 255 : 0
    spot.addColorStop(0, `rgba(${tone},${tone},${tone},0.16)`)
    spot.addColorStop(1, `rgba(${tone},${tone},${tone},0)`)
    ctx.fillStyle = spot
    ctx.fillRect(0, 0, 256, 256)
  }
  bumps = new THREE.CanvasTexture(canvas)
  bumps.wrapS = bumps.wrapT = THREE.RepeatWrapping
  return bumps
}

const materials = new Map()
export function clay(color, options = {}) {
  const key = color + JSON.stringify(options)
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshPhysicalMaterial({
      color, roughness: 0.58, clearcoat: 0.22, clearcoatRoughness: 0.5, bumpMap: clayBumps(), bumpScale: 0.6, ...options,
    }))
  }
  return materials.get(key)
}
export const gloss = (color) => clay(color, { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, bumpScale: 0 })

export function mesh(geometry, material, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1, shadow = true } = {}) {
  const object = new THREE.Mesh(geometry, typeof material === 'string' ? clay(material) : material)
  object.position.set(...at)
  object.rotation.set(...turn)
  if (Array.isArray(scale)) object.scale.set(...scale)
  else object.scale.setScalar(scale)
  object.castShadow = object.receiveShadow = shadow
  return object
}

export const ball = (size, material, options) => mesh(new THREE.SphereGeometry(size, 40, 28), material, options)
export const pill = (size, length, material, options) => mesh(new THREE.CapsuleGeometry(size, length, 10, 24), material, options)
export const tube = (top, bottom, height, material, options) => mesh(new THREE.CylinderGeometry(top, bottom, height, 48), material, options)
export const ring = (size, thick, material, options) => mesh(new THREE.TorusGeometry(size, thick, 16, 56), material, options)
export const box = (w, h, d, round, material, options) => mesh(new RoundedBoxGeometry(w, h, d, 5, round), material, options)

export function group(...parts) {
  const object = new THREE.Group()
  object.add(...parts.flat().filter(Boolean))
  return object
}

// A flat picture drawn with canvas, for labels and paper. Call .draw() again to change it.
export function picture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.draw = (...args) => {
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    paint(ctx, width, height, ...args)
    texture.needsUpdate = true
  }
  return texture
}
export const FONT = "'Archivo Variable', Arial, sans-serif"
