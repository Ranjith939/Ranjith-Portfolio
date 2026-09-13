// Shared between the SEED DOM controller and its lazy 3D scene (kept free of three.js imports).
export interface RoverSim {
  x: number
  inspect: boolean
  detect: boolean
  spray: boolean
  snap: boolean
}

export const CHECKPOINT_X = Array.from({ length: 6 }, (_, i) => -9 + i * 3.6)
export const ROVER_START = -4
