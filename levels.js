// Luthier Astrolabe - Level Definitions
// Total Levels: 5

const LEVELS = [
  {
    id: 1,
    name: 'Level 1: First Alignment',
    difficulty: 'Beginner',
    implemented: true,
    dawnDuration: 180,
    toleranceDeg: 8,
    requiredBearings: 2,
    targetStar: { x: 480, y: 260, name: 'Vega', constellation: 'Lyra' },
    tolerance: 28,
    thermal: { minTemp: 18, maxTemp: 24, cycleDuration: 28, driftRate: 0.15 },
    rigs: [
      {
        id: 'RIG-NW',
        name: 'North-West Soundboard Rig',
        x: 210,
        y: 172,
        interactionRadius: 76,
        thermalSensitivity: 0.5,
        currentAltitude: 25,
        targetAltitude: 45,
        currentBearing: 90,
        targetBearing: 108,
        stringTension: 'Nominal'
      },
      {
        id: 'RIG-NE',
        name: 'North-East Soundboard Rig',
        x: 750,
        y: 172,
        interactionRadius: 76,
        thermalSensitivity: 0.5,
        currentAltitude: 135,
        targetAltitude: 160,
        currentBearing: 230,
        targetBearing: 252,
        stringTension: 'Nominal'
      }
    ],
    tension: {
      barriersEnabled: false,
      growthRate: 0.8,
      activateThreshold: 80,
      releaseThreshold: 40,
      releaseAmount: 35,
      releaseCooldown: 8,
      barriers: []
    }
  },
  {
    id: 2,
    name: 'Level 2: Dissonant Workshop',
    difficulty: 'Advanced',
    implemented: true,
    dawnDuration: 150,
    toleranceDeg: 6,
    requiredBearings: 3,
    targetStar: { x: 430, y: 290, name: 'Deneb', constellation: 'Cygnus' },
    tolerance: 26,
    thermal: { minTemp: 14, maxTemp: 30, cycleDuration: 18, driftRate: 0.4 },
    rigs: [
      {
        id: 'RIG-NW',
        name: 'North-West Soundboard Rig',
        x: 210,
        y: 172,
        interactionRadius: 72,
        thermalSensitivity: 0.9,
        currentAltitude: 20,
        targetAltitude: 52,
        currentBearing: 110,
        targetBearing: 128,
        stringTension: 'Nominal'
      },
      {
        id: 'RIG-NE',
        name: 'North-East Soundboard Rig',
        x: 750,
        y: 172,
        interactionRadius: 72,
        thermalSensitivity: 1.05,
        currentAltitude: 130,
        targetAltitude: 155,
        currentBearing: 230,
        targetBearing: 250,
        stringTension: 'Tense'
      },
      {
        id: 'RIG-S',
        name: 'South Central Soundboard Rig',
        x: 210,
        y: 472,
        interactionRadius: 72,
        thermalSensitivity: 0.95,
        currentAltitude: 280,
        targetAltitude: 305,
        currentBearing: 35,
        targetBearing: 50,
        stringTension: 'Nominal'
      }
    ],
    tension: {
      barriersEnabled: true,
      growthRate: 2.0,
      activateThreshold: 65,
      releaseThreshold: 35,
      releaseAmount: 35,
      releaseCooldown: 8,
      barriers: [
        { id: 'bar-n', x: 290, y: 166, w: 380, h: 12 }
      ]
    }
  },
  {
    id: 3,
    name: 'Level 3: Thermal Distortion',
    difficulty: 'Hard',
    implemented: true,
    dawnDuration: 140,
    toleranceDeg: 5,
    requiredBearings: 4,
    thermalZones: true,
    targetStar: { x: 530, y: 285, name: 'Altair', constellation: 'Aquila' },
    tolerance: 24,
    thermal: { minTemp: 12, maxTemp: 32, cycleDuration: 14, driftRate: 0.55 },
    rigs: [
      {
        id: 'RIG-NW',
        name: 'Furnace-Side NW Rig',
        x: 210,
        y: 172,
        interactionRadius: 72,
        thermalZone: 'heated',
        thermalSensitivity: 1.25,
        currentAltitude: 22,
        targetAltitude: 45,
        currentBearing: 95,
        targetBearing: 112,
        stringTension: 'Tense'
      },
      {
        id: 'RIG-NE',
        name: 'Frost-Side NE Rig',
        x: 750,
        y: 172,
        interactionRadius: 72,
        thermalZone: 'cold',
        thermalSensitivity: 1.25,
        currentAltitude: 140,
        targetAltitude: 160,
        currentBearing: 235,
        targetBearing: 252,
        stringTension: 'Nominal'
      },
      {
        id: 'RIG-SW',
        name: 'Furnace-Side SW Rig',
        x: 210,
        y: 472,
        interactionRadius: 72,
        thermalZone: 'heated',
        thermalSensitivity: 1.0,
        currentAltitude: 280,
        targetAltitude: 300,
        currentBearing: 35,
        targetBearing: 52,
        stringTension: 'Dissonant'
      },
      {
        id: 'RIG-SE',
        name: 'Frost-Side SE Rig',
        x: 750,
        y: 472,
        interactionRadius: 72,
        thermalZone: 'cold',
        thermalSensitivity: 1.0,
        currentAltitude: 205,
        targetAltitude: 225,
        currentBearing: 290,
        targetBearing: 308,
        stringTension: 'Nominal'
      }
    ],
    tension: {
      barriersEnabled: true,
      growthRate: 2.6,
      activateThreshold: 60,
      releaseThreshold: 35,
      releaseAmount: 35,
      releaseCooldown: 9,
      barriers: [
        { id: 'bar-n', x: 290, y: 166, w: 380, h: 12 },
        { id: 'bar-s', x: 290, y: 466, w: 380, h: 12 }
      ]
    }
  },
  {
    id: 4,
    name: 'Level 4: Harmonic Chaos',
    difficulty: 'Expert',
    implemented: true,
    dawnDuration: 130,
    toleranceDeg: 4,
    requiredBearings: 5,
    thermalZones: true,
    targetStar: { x: 460, y: 335, name: 'Schedar', constellation: 'Cassiopeia' },
    tolerance: 22,
    thermal: { minTemp: 10, maxTemp: 34, cycleDuration: 11, driftRate: 0.7 },
    rigs: [
      {
        id: 'RIG-NW',
        name: 'Furnace-Side NW Rig',
        x: 210,
        y: 172,
        interactionRadius: 72,
        thermalZone: 'heated',
        thermalSensitivity: 1.3,
        currentAltitude: 24,
        targetAltitude: 45,
        currentBearing: 100,
        targetBearing: 118,
        stringTension: 'Dissonant'
      },
      {
        id: 'RIG-NE',
        name: 'Frost-Side NE Rig',
        x: 750,
        y: 172,
        interactionRadius: 72,
        thermalZone: 'cold',
        thermalSensitivity: 1.3,
        currentAltitude: 145,
        targetAltitude: 162,
        currentBearing: 235,
        targetBearing: 248,
        stringTension: 'Tense'
      },
      {
        id: 'RIG-SW',
        name: 'Furnace-Side SW Rig',
        x: 210,
        y: 472,
        interactionRadius: 72,
        thermalZone: 'heated',
        thermalSensitivity: 1.15,
        currentAltitude: 285,
        targetAltitude: 302,
        currentBearing: 32,
        targetBearing: 48,
        stringTension: 'Dissonant'
      },
      {
        id: 'RIG-SE',
        name: 'Frost-Side SE Rig',
        x: 750,
        y: 472,
        interactionRadius: 72,
        thermalZone: 'cold',
        thermalSensitivity: 1.15,
        currentAltitude: 205,
        targetAltitude: 222,
        currentBearing: 295,
        targetBearing: 312,
        stringTension: 'Tense'
      },
      {
        id: 'RIG-C',
        name: 'Central Resonance Rig',
        x: 480,
        y: 320,
        interactionRadius: 72,
        thermalZone: 'neutral',
        thermalSensitivity: 1.0,
        currentAltitude: 75,
        targetAltitude: 90,
        currentBearing: 165,
        targetBearing: 180,
        stringTension: 'Nominal'
      }
    ],
    tension: {
      barriersEnabled: true,
      growthRate: 3.2,
      activateThreshold: 55,
      releaseThreshold: 30,
      releaseAmount: 35,
      releaseCooldown: 10,
      barriers: [
        { id: 'bar-n', x: 290, y: 166, w: 380, h: 12 },
        { id: 'bar-s', x: 290, y: 466, w: 380, h: 12 },
        { id: 'bar-w', x: 204, y: 204, w: 12, h: 236 }
      ]
    }
  },
  {
    id: 5,
    name: 'Level 5: The Final Constellation',
    difficulty: 'Master',
    implemented: true,
    dawnDuration: 120,
    toleranceDeg: 3,
    requiredBearings: 5,
    thermalZones: true,
    targetStar: { x: 505, y: 315, name: 'Rigel', constellation: 'Orion' },
    tolerance: 20,
    thermal: { minTemp: 8, maxTemp: 36, cycleDuration: 10, driftRate: 0.75 },
    rigs: [
      { id: 'RIG-NW', name: 'Furnace-Side NW Rig', x: 210, y: 172, interactionRadius: 72, thermalZone: 'heated', thermalSensitivity: 1.35, currentAltitude: 20, targetAltitude: 45, currentBearing: 95, targetBearing: 115, stringTension: 'Dissonant' },
      { id: 'RIG-NE', name: 'Frost-Side NE Rig', x: 750, y: 172, interactionRadius: 72, thermalZone: 'cold', thermalSensitivity: 1.35, currentAltitude: 145, targetAltitude: 165, currentBearing: 235, targetBearing: 252, stringTension: 'Dissonant' },
      { id: 'RIG-SW', name: 'Furnace-Side SW Rig', x: 210, y: 472, interactionRadius: 72, thermalZone: 'heated', thermalSensitivity: 1.2, currentAltitude: 280, targetAltitude: 300, currentBearing: 35, targetBearing: 52, stringTension: 'Tense' },
      { id: 'RIG-SE', name: 'Frost-Side SE Rig', x: 750, y: 472, interactionRadius: 72, thermalZone: 'cold', thermalSensitivity: 1.2, currentAltitude: 205, targetAltitude: 225, currentBearing: 292, targetBearing: 310, stringTension: 'Tense' },
      { id: 'RIG-C', name: 'Zenith Resonance Rig', x: 480, y: 320, interactionRadius: 72, thermalZone: 'neutral', thermalSensitivity: 1.05, currentAltitude: 70, targetAltitude: 90, currentBearing: 162, targetBearing: 180, stringTension: 'Nominal' }
    ],
    tension: {
      barriersEnabled: true,
      growthRate: 3.6,
      activateThreshold: 50,
      releaseThreshold: 30,
      releaseAmount: 35,
      releaseCooldown: 10,
      barriers: [
        { id: 'bar-n', x: 290, y: 166, w: 380, h: 12 },
        { id: 'bar-s', x: 290, y: 466, w: 380, h: 12 },
        { id: 'bar-w', x: 204, y: 204, w: 12, h: 236 },
        { id: 'bar-e', x: 744, y: 204, w: 12, h: 236 }
      ]
    }
  }
];
