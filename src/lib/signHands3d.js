// The realistic signing hands: two rigged hand models (public/sign-hands/, MIT) posed from the sign language skeleton
// and lit softly. createHands3d rejects when WebGL or the models are not available.
import {
  Color, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, Matrix4, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, OrthographicCamera, Quaternion, Scene, TorusGeometry, Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Pose, fingerTip } from '@three-ws/sign-language'
import { RAISED, followHands } from './signFigure'

const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky']
// our skeleton's finger bones 1-3 -> the model's joints, then the fingertip
const JOINTS = {
  Thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  ...Object.fromEntries(FINGERS.map((f) => [f, ['proximal', 'intermediate', 'distal'].map((j) => `${f.toLowerCase()}-finger-phalanx-${j}`)
    .concat(`${f.toLowerCase()}-finger-tip`)])),
}
const DIGITS = Object.keys(JOINTS)
const vec = (a) => new Vector3(...a)
const quat = (a) => new Quaternion(...a)

// A rotation whose x runs along `along` and whose y leans to `side`
function frame(along, side) {
  const x = along.clone().normalize()
  const z = x.clone().cross(side).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, z.clone().cross(x), z))
}

// The same directions read from either hand at rest: where the palm and each finger piece point
function restFrames(wrist, points) {
  const across = points.Index[0].clone().sub(points.Pinky[0])
  const forward = points.Middle[0].clone().sub(wrist)
  const palm = forward.clone().cross(across)
  return {
    hand: frame(forward, across),
    // the thumb lies across the palm, so it is measured against the palm's face instead
    ...Object.fromEntries(DIGITS.map((d) => [d, [0, 1, 2].map((i) => frame(points[d][i + 1].clone().sub(points[d][i]), d === 'Thumb' ? palm : across))])),
  }
}

function skeletonPoints(pose, side) {
  return Object.fromEntries(DIGITS.map((d) => [d, [1, 2, 3].map((i) => vec(pose.worldPos(`${side}Hand${d}${i}`))).concat(vec(fingerTip(pose, side, d)))]))
}

// Warmer fingertips and knuckles, a lighter palm: painted once on the model at rest
function paintSkin(mesh, wrist, points, palmOut) {
  const { position, normal } = mesh.geometry.attributes
  const [skin, warm, pale] = ['#c98b62', '#c2694e', '#e6b594'].map((c) => new Color(c))
  const spots = DIGITS.flatMap((d) => [[points[d][3], 0.014, 0.55], [points[d][1], 0.009, 0.3], [points[d][0], 0.011, 0.25]])
  const colours = []
  const p = new Vector3()
  const n = new Vector3()
  const c = new Color()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
    n.fromBufferAttribute(normal, i).transformDirection(mesh.matrixWorld)
    c.copy(skin).lerp(pale, Math.max(0, n.dot(palmOut)) * 0.75)
    for (const [spot, size, amount] of spots) c.lerp(warm, amount * Math.exp(-p.distanceToSquared(spot) / (2 * size * size)))
    colours.push(c.r, c.g, c.b)
  }
  mesh.geometry.setAttribute('color', new Float32BufferAttribute(colours, 3))
}

async function loadHand(loader, side, scene) {
  const gltf = await loader.loadAsync(`/sign-hands/${side.toLowerCase()}.glb`)
  gltf.scene.updateMatrixWorld(true)
  let mesh
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o })
  const joints = Object.fromEntries(mesh.skeleton.bones.map((b) => [b.name, b]))
  const rest = Object.fromEntries(Object.entries(joints).map(([name, b]) => [name, {
    pos: b.getWorldPosition(new Vector3()), quat: b.getWorldQuaternion(new Quaternion()), scale: b.getWorldScale(new Vector3()),
  }]))
  const wrist = rest.wrist.pos
  const points = Object.fromEntries(DIGITS.map((d) => [d, JOINTS[d].map((j) => rest[j].pos)]))

  const still = new Pose()
  const ourWrist = vec(still.worldPos(`${side}Hand`))
  const ourPoints = skeletonPoints(still, side)
  const ours = restFrames(ourWrist, ourPoints)
  const theirs = restFrames(wrist, points)
  // turns a model joint at rest so that it lies like our bone at rest
  const align = (a, b) => a.clone().multiply(b.clone().invert())
  const size = ourPoints.Middle[0].distanceTo(ourWrist) / points.Middle[0].distanceTo(wrist)

  const palmOut = points.Middle[0].clone().sub(wrist).cross(points.Index[0].clone().sub(points.Pinky[0])).normalize()
  if (side === 'Left') palmOut.negate()
  paintSkin(mesh, wrist, points, palmOut)
  mesh.material = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new Color('#ff9a78'), clearcoat: 0.08, clearcoatRoughness: 0.6 })
  mesh.frustumCulled = false
  mesh.castShadow = true
  mesh.receiveShadow = true

  const group = new Group()
  group.add(mesh)
  Object.values(joints).forEach((b) => group.add(b))
  const cloth = new MeshStandardMaterial({ color: '#ece6da', roughness: 0.9 })
  const sleeve = new Mesh(new CylinderGeometry(0.043, 0.036, 0.3, 40).translate(0, 0.15, 0), cloth) // y runs to the elbow
  const cuff = new Mesh(new TorusGeometry(0.036, 0.0045, 14, 48).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#e6b93d', roughness: 0.35, metalness: 0.6 }))
  sleeve.castShadow = sleeve.receiveShadow = cuff.castShadow = true
  const arm = new Group()
  arm.add(sleeve, cuff)
  group.add(arm)
  scene.add(group)

  const inverseRest = (bone) => quat(still.worldQuat(bone)).invert()
  const handAlign = align(ours.hand, theirs.hand)
  const handRest = inverseRest(`${side}Hand`)
  const digits = DIGITS.map((d) => ({
    names: JOINTS[d],
    bones: [1, 2, 3].map((i) => `${side}Hand${d}${i}`),
    rests: [1, 2, 3].map((i) => inverseRest(`${side}Hand${d}${i}`)),
    aligns: [0, 1, 2].map((i) => align(ours[d][i], theirs[d][i])),
  }))
  const inFingers = new Set(digits.flatMap((d) => d.names))
  const place = (name, pos, turn) => {
    const b = joints[name]
    if (!b) return
    b.position.copy(pos)
    b.quaternion.copy(turn).multiply(rest[name].quat)
    b.scale.copy(rest[name].scale).multiplyScalar(size)
  }

  return (pose) => {
    const at = vec(pose.worldPos(`${side}Hand`))
    group.visible = at.y >= RAISED
    if (!group.visible) return
    const turn = quat(pose.worldQuat(`${side}Hand`)).multiply(handRest).multiply(handAlign)
    const onPalm = (name) => rest[name].pos.clone().sub(wrist).multiplyScalar(size).applyQuaternion(turn).add(at)
    Object.keys(joints).forEach((name) => { if (!inFingers.has(name)) place(name, onPalm(name), turn) })
    for (const { names, bones, rests, aligns } of digits) {
      let pos = onPalm(names[0])
      names.slice(0, 3).forEach((name, i) => {
        const bend = quat(pose.worldQuat(bones[i])).multiply(rests[i]).multiply(aligns[i])
        place(name, pos, bend)
        pos = rest[names[i + 1]].pos.clone().sub(rest[name].pos).multiplyScalar(size).applyQuaternion(bend).add(pos)
        if (i === 2) place(names[3], pos, bend)
      })
    }
    const toElbow = vec(pose.worldPos(`${side}ForeArm`)).sub(at).normalize()
    arm.position.copy(at).addScaledVector(toElbow, 0.022)
    arm.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), toElbow)
  }
}

export async function createHands3d(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  try {
    renderer.setSize(canvas.width, canvas.height, false)
    renderer.shadowMap.enabled = true
    const scene = new Scene()
    scene.add(new HemisphereLight('#fff6ea', '#8d7a86', 1.7))
    const key = new DirectionalLight('#fff0dc', 2.6)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.0015
    Object.assign(key.shadow.camera, { left: -0.35, right: 0.35, top: 0.35, bottom: -0.35, near: 0.1, far: 3 })
    const rim = new DirectionalLight('#cfe0ff', 2.2) // a bright edge that lifts the fingers off the dark circle
    scene.add(key, key.target, rim, rim.target)
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
    const loader = new GLTFLoader()
    const hands = await Promise.all(['Left', 'Right'].map((side) => loadHand(loader, side, scene)))

    const draw = (pose, wanted) => {
      hands.forEach((hand) => hand(pose))
      const view = followHands(pose, wanted)
      const half = view.span / 2
      Object.assign(camera, { left: -half, right: half, top: half, bottom: -half })
      camera.updateProjectionMatrix()
      camera.position.set(view.x, view.y, 4)
      key.position.set(view.x - 0.5, view.y + 0.9, 1.3)
      key.target.position.set(view.x, view.y, 0.2)
      rim.position.set(view.x + 0.9, view.y + 0.3, -0.4)
      rim.target.position.copy(key.target.position)
      renderer.render(scene, camera)
    }
    return { draw, dispose: () => renderer.dispose() }
  } catch (e) {
    renderer.dispose()
    throw e
  }
}
