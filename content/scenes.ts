// Hotspots in the painted plates, as fractions of the plate (x of width,
// y of height). Desktop plates are 16:9, mobile plates (-m) are 9:16.
// Generated from scripts/paint/meta.json. If a plate is replaced by a final
// render, move these points to match the new image.
export const plates = {
  hero: {
    desktop: {
      boat: [0.5, 0.8],
      lamp: [0.4967, 0.7227],
      ringApex: [0.6822, 0.1502],
      horizon: 0.6,
    },
    mobile: {
      boat: [0.4, 0.535],
      lamp: [0.3894, 0.4841],
      ringApex: [0.5, 0.1883],
      horizon: 0.44,
    },
  },
  apps: {
    desktop: {
      facet: { x: 0.645, y: 0.4366, w: 0.1043, h: 0.198 },
      lens: { x: 0.645, top: 0.1, bottom: 0.76, r: 0.1337 },
    },
    mobile: {
      facet: { x: 0.5, y: 0.2893, w: 0.2148, h: 0.129 },
      lens: { x: 0.5, top: 0.07, bottom: 0.5, r: 0.2752 },
    },
  },
  process: {
    desktop: {
      chambers: [
        { x: 0.4337, y: 0.9314, w: 0.0963 },
        { x: 0.5392, y: 0.787, w: 0.0986 },
        { x: 0.6462, y: 0.6404, w: 0.101 },
        { x: 0.7548, y: 0.4916, w: 0.1034 },
        { x: 0.8651, y: 0.3405, w: 0.1059 },
      ],
    },
    mobile: {
      chambers: [
        { x: 0.4118, y: 0.6565, w: 0.0772 },
        { x: 0.5, y: 0.5877, w: 0.0781 },
        { x: 0.5903, y: 0.5174, w: 0.079 },
        { x: 0.6827, y: 0.4453, w: 0.0799 },
        { x: 0.7773, y: 0.3715, w: 0.0809 },
      ],
    },
  },
  desk: {
    desktop: {
      dial: {
        x: 0.735,
        y: 0.42,
        r: 0.1322,
        rh: 0.235,
        sectors: [-2.7018, -1.9478, -1.1938, -0.4398],
      },
      pages: {
        left: [
          [0.19, 0.69],
          [0.37, 0.696],
          [0.37, 0.99],
          [0.166, 0.984],
        ],
        right: [
          [0.37, 0.696],
          [0.55, 0.69],
          [0.574, 0.984],
          [0.37, 0.99],
        ],
      },
    },
    mobile: {
      dial: {
        x: 0.66,
        y: 0.22,
        r: 0.22,
        rh: 0.1238,
        sectors: [-2.7018, -1.9478, -1.1938, -0.4398],
      },
      pages: {
        left: [
          [0.14, 0.65],
          [0.5, 0.6556],
          [0.5, 0.93],
          [0.092, 0.9244],
        ],
        right: [
          [0.5, 0.6556],
          [0.86, 0.65],
          [0.908, 0.9244],
          [0.5, 0.93],
        ],
      },
    },
  },
  dawn: {
    desktop: {
      harbour: [0.8596, 0.6404],
      ring: [0.17, 0.47],
      wake: [
        [0.202, 0.6124],
        [0.2287, 0.7145],
        [0.37, 0.8],
        [0.5089, 0.7779],
      ],
      boat: [0.7946, 0.6604],
    },
    mobile: {
      harbour: [0.8487, 0.5199],
      ring: [0.18, 0.3],
      wake: [
        [0.1541, 0.3868],
        [0.1535, 0.447],
        [0.3, 0.53],
        [0.4954, 0.5145],
      ],
      boat: [0.7837, 0.5399],
    },
  },
} as const;
