import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'

// === Scene ===
const scene = new THREE.Scene()

// === Camera ===
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100
)
camera.position.set(3, 2, 5)
scene.add(camera)

// === Renderer ===
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('canvas.webgl'),
  antialias: true
})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearColor(0x202020)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

// === Lights ===
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
directionalLight.position.set(5, 10, 5)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.width = 2048
directionalLight.shadow.mapSize.height = 2048
scene.add(directionalLight)

// === Floor ===
const floorGeometry = new THREE.PlaneGeometry(20, 20)
const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x555555,
  roughness: 0.8,
  metalness: 0.2
})
const floor = new THREE.Mesh(floorGeometry, floorMaterial)
floor.rotation.x = -Math.PI * 0.5
floor.receiveShadow = true
scene.add(floor)

// === Controls ===
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

// === Loaders ===
const dracoLoader = new DRACOLoader()
dracoLoader.setDecoderPath('/draco/')

const gltfLoader = new GLTFLoader()
gltfLoader.setDRACOLoader(dracoLoader)

// === Load Draco-Compressed Duck ===
gltfLoader.load(
  '/models/Duck/glTF-Draco/Duck.gltf',
  (gltf) => {
    console.log('✅ Draco Duck loaded:', gltf)
    const duck = gltf.scene
    duck.scale.set(0.01, 0.01, 0.01)
    duck.position.set(-1, 0, 0)
    duck.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
      }
    })
    scene.add(duck)
  },
  (progress) => {
    console.log(`Duck loading: ${(progress.loaded / progress.total * 100).toFixed(1)}%`)
  },
  (error) => {
    console.error('❌ Duck load error:', error)
  }
)

// === Load Animated Fox ===
let mixer = null

gltfLoader.load(
  '/models/Fox/glTF/Fox.gltf',
  (gltf) => {
    console.log('✅ Fox loaded:', gltf)
    const fox = gltf.scene
    fox.scale.set(0.03, 0.03, 0.03)
    fox.position.set(2, 0, 0)
    fox.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
      }
    })
    scene.add(fox)

    // Create animation mixer
    mixer = new THREE.AnimationMixer(fox)
    const action = mixer.clipAction(gltf.animations[0])
    action.play()
  },
  (progress) => {
    console.log(`Fox loading: ${(progress.loaded / progress.total * 100).toFixed(1)}%`)
  },
  (error) => {
    console.error('❌ Fox load error:', error)
  }
)

// === Handle Window Resize ===
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// === Animation Loop ===
const clock = new THREE.Clock()

const tick = () => {
  const deltaTime = clock.getDelta()

  // Update controls
  controls.update()

  // Update animations
  if (mixer) {
    mixer.update(deltaTime)
  }

  // Render scene
  renderer.render(scene, camera)

  // Next frame
  window.requestAnimationFrame(tick)
}
tick()
