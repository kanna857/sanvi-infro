import type { MasterplanRoad, MasterplanZone } from '../../types'

function rect(
  x0: number,
  z0: number,
  w: number,
  h: number,
): [number, number][] {
  return [
    [Number(x0.toFixed(2)), Number(z0.toFixed(2))],
    [Number((x0 + w).toFixed(2)), Number(z0.toFixed(2))],
    [Number((x0 + w).toFixed(2)), Number((z0 + h).toFixed(2))],
    [Number(x0.toFixed(2)), Number((z0 + h).toFixed(2))],
  ]
}

export const BYPASS_KALVAKUTHI_ZONES: MasterplanZone[] = [
  {
    id: 'kalva-north-park',
    label: 'North Park (10% Open Space)',
    kind: 'park',
    polygon: [
      [-19.5, -37.0],
      [0.4, -39.0],
      [1.2, -27.5],
      [-19.5, -27.5],
    ],
  },
  {
    id: 'kalva-east-park',
    label: 'East Public Open Space / Park',
    kind: 'park',
    polygon: [
      [1.0, -24.0],
      [3.6, -24.0],
      [4.2, -2.5],
      [1.0, -2.5],
    ],
  },
]

export const BYPASS_KALVAKUTHI_BOUNDARIES: [number, number][][] = [
  [
    [-19.6, -37.1],
    [0.5, -39.1],
    [4.3, -2.4],
    [1.0, -2.4],
    [1.0, 23.0],
    [13.0, 23.0],
    [13.0, 27.2],
    [17.3, 27.2],
    [21.6, 52.1],
    [20.2, 61.8],
    [-19.6, 37.5],
    [-19.6, -37.1],
  ],
]

export const BYPASS_KALVAKUTHI_ROADS: MasterplanRoad[] = [
  {
    id: 'kalva-road-top-ew',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: rect(-19.5, -27.4, 20.5, 3.3),
  },
  {
    id: 'kalva-road-west-ns',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: [
      [-14.8, -24.1],
      [-11.5, -24.1],
      [-11.5, 42.2],
      [-14.8, 40.3],
    ],
  },
  {
    id: 'kalva-road-east-ns',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: rect(-2.4, -24.1, 3.3, 47.4),
  },
  {
    id: 'kalva-road-mid-ew',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: rect(-19.5, -2.3, 20.4, 3.4),
  },
  {
    id: 'kalva-road-ext-33',
    label: "33'-0\" ROAD (EXTERNAL)",
    widthLabel: "33'-0\" Wide",
    kind: 'external',
    polygon: [
      [0.9, -2.3],
      [13.5, -3.1],
      [13.5, 0.2],
      [0.9, 1.1],
    ],
  },
  {
    id: 'kalva-road-40-ew',
    label: "PROPOSED ROAD 40'-0\" WIDE",
    widthLabel: "40'-0\" Wide",
    kind: 'main',
    polygon: rect(-19.5, 23.1, 32.5, 4.0),
  },
  {
    id: 'kalva-road-ext-40',
    label: "40'-0\" ROAD (EXTERNAL)",
    widthLabel: "40'-0\" Wide",
    kind: 'external',
    polygon: rect(13.0, 23.1, 10.5, 4.0),
  },
  {
    id: 'kalva-road-north-stub-33',
    label: "33'-0\" ROAD",
    widthLabel: "33'-0\" Wide",
    kind: 'external',
    polygon: rect(4.8, 13.0, 3.3, 10.1),
  },
  {
    id: 'kalva-road-lower-center-ns',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: [
      [-3.6, 27.1],
      [-0.3, 27.1],
      [-0.3, 49.4],
      [-3.6, 47.4],
    ],
  },
  {
    id: 'kalva-road-lower-east-ns',
    label: "PROPOSED ROAD 33'-0\" WIDE",
    widthLabel: "33'-0\" Wide",
    kind: 'internal',
    polygon: [
      [9.2, 27.1],
      [12.6, 27.1],
      [12.6, 57.6],
      [9.2, 55.6],
    ],
  },
  {
    id: 'kalva-road-existing-sw',
    label: "EXISTING 33'-0\" WIDE ROAD",
    widthLabel: "33'-0\" Wide",
    kind: 'external',
    polygon: [
      [-24.0, 34.5],
      [-19.5, 37.5],
      [20.2, 61.8],
      [23.2, 63.4],
      [21.6, 66.4],
      [-25.6, 37.6],
    ],
  },
]

export const BYPASS_KALVAKUTHI_PLOT_POLYGONS: Record<
  string,
  [number, number][]
> = (() => {
  const map: Record<string, [number, number][]> = {}

  ;['21', '20', '19', '18', '17', '16', '15'].forEach((num, i) => {
    map[`kalva-b1-p${num}`] = rect(-19.5, -24.0 + i * 3.1, 4.6, 3.05)
  })
  ;['14', '13', '12', '11', '10', '9', '8'].forEach((num, i) => {
    map[`kalva-b1-p${num}`] = rect(-19.5, 1.2 + i * 3.1, 4.6, 3.05)
  })
  ;['7', '6', '5'].forEach((num, i) => {
    const zTop = 27.2 + i * 3.1
    map[`kalva-b1-p${num}`] =
      i < 2
        ? rect(-19.5, zTop, 4.6, 3.05)
        : [
            [-19.5, zTop],
            [-14.9, zTop],
            [-14.9, zTop + 4.8],
            [-19.5, zTop + 1.8],
          ]
  })

  ;['1', '2', '3', '4', '5', '6', '7'].forEach((num, i) => {
    map[`kalva-b3-p${num}`] = rect(-11.4, -24.0 + i * 3.1, 4.4, 3.05)
  })
  ;['8', '9', '10', '11', '12', '13', '14'].forEach((num, i) => {
    map[`kalva-b3-p${num}`] = rect(-11.4, 1.2 + i * 3.1, 4.4, 3.05)
  })
  ;['1', '2', '3', '4'].forEach((num, i) => {
    const zTop = 27.2 + i * 3.3
    map[`kalva-sw-c-${num}`] =
      i < 3
        ? rect(-11.4, zTop, 3.8, 3.25)
        : [
            [-11.4, zTop],
            [-7.6, zTop],
            [-7.6, zTop + 4.3],
            [-11.4, zTop + 1.5],
          ]
  })

  ;['28', '27', '26', '25', '24', '23', '22'].forEach((num, i) => {
    map[`kalva-b4-p${num}`] = rect(-6.9, -24.0 + i * 3.1, 4.4, 3.05)
  })
  ;['21', '20', '19', '18', '17', '16', '15'].forEach((num, i) => {
    map[`kalva-b4-p${num}`] = rect(-6.9, 1.2 + i * 3.1, 4.4, 3.05)
  })
  ;['14', '13', '12', '11', '10'].forEach((num, i) => {
    const zTop = 27.2 + i * 3.2
    map[`kalva-b4-p${num}`] =
      i < 4
        ? rect(-7.5, zTop, 3.8, 3.15)
        : [
            [-7.5, zTop],
            [-3.7, zTop],
            [-3.7, zTop + 4.2],
            [-7.5, zTop + 1.4],
          ]
  })
  ;['2', '3', '4', '5', '6', '7', '8', '9'].forEach((num, i) => {
    const zTop = 27.2 + i * 3.0
    map[`kalva-b4-p${num}`] =
      i < 7
        ? rect(-0.2, zTop, 4.6, 2.95)
        : [
            [-0.2, zTop],
            [4.4, zTop],
            [4.4, zTop + 5.2],
            [-0.2, zTop + 2.5],
          ]
  })
  map['kalva-b4-p1'] = rect(4.5, 27.2, 4.6, 3.0)

  ;['18', '17', '16', '15', '14', '13', '12'].forEach((num, i) => {
    const zTop = 30.25 + i * 3.0
    map[`kalva-b2-p${num}`] =
      i < 6
        ? rect(4.5, zTop, 4.6, 2.95)
        : [
            [4.5, zTop],
            [9.1, zTop],
            [9.1, zTop + 5.8],
            [4.5, zTop + 3.2],
          ]
  })
  ;['1', '2', '3', '4', '5', '6', '7'].forEach((num, i) => {
    map[`kalva-b2-p${num}`] = rect(12.7, 27.2 + i * 3.05, 4.6 + i * 0.25, 3.0)
  })
  map['kalva-b2-p8'] = rect(12.7, 48.55, 8.8, 3.5)
  map['kalva-b2-p9'] = rect(12.7, 52.1, 8.3, 3.3)
  map['kalva-b2-p11'] = [
    [12.7, 55.45],
    [16.7, 55.45],
    [16.7, 59.8],
    [12.7, 57.6],
  ]
  map['kalva-b2-p10'] = [
    [16.75, 55.45],
    [20.6, 55.45],
    [20.1, 61.5],
    [16.75, 59.85],
  ]

  return map
})()
