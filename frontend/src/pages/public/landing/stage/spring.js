// Values that move to their target like a spring, so every movement feels alive.
// const values = springs({ x: 0 }); values.to({ x: 2 }); values.step(delta); values.x
export function springs(start, { stiffness = 90, damping = 13 } = {}) {
  const names = Object.keys(start)
  const target = { ...start }
  const speed = Object.fromEntries(names.map((name) => [name, 0]))
  const values = { ...start }

  values.to = (next) => Object.assign(target, next)
  values.push = (name, amount) => { speed[name] += amount }
  values.step = (delta) => {
    // Small steps keep the spring calm when the browser is slow
    const count = Math.ceil(delta / 0.012)
    const part = delta / count
    for (let i = 0; i < count; i++) {
      for (const name of names) {
        speed[name] += ((target[name] - values[name]) * stiffness - speed[name] * damping) * part
        values[name] += speed[name] * part
      }
    }
  }
  return values
}
