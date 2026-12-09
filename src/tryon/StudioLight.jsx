// Tryon-Light: soft studio light made in code (no HDR file, no CDN).
import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export default function StudioLight() {
  const { gl, scene } = useThree()

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = env.texture   // makes gold / glass / pearls look real
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[10, 30, 50]} intensity={1.1} />
    </>
  )
}
