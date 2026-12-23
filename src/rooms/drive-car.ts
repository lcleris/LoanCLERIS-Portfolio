import { CatmullRomCurve3, Vector3 } from "three"

// The car of `assets/posters/2024-4-series.webp`, traced on the picture enlarged three times, from
// its point (40, 720). A line is a list of x and y that a smooth curve goes through: `/` is a sharp
// corner, and `z` closes the curve.

const SILVER = 0x84_be_ff
export const CYAN = 0x4f_c4_ff

const DEEP = 0x3f_7f_e0

const CHROME = 0xe4_f2_ff

const WARM = 0xff_e6_b8

const RED = 0xff_3a_4a

interface Stroke {
  d: string
  thick: number
  tone: number
  // When the light draws it, in shares of the whole drawing.
  from: number
  to: number
}

const strokes = (
  { from, thick, to, tone }: Omit<Stroke, "d">,
  lines: readonly string[]
) =>
  lines.map((d, i) => {
    const wait = ((to - from) * 0.5 * i) / lines.length

    return {
      d,
      from: from + wait,
      thick,
      to: from + wait + (to - from) / 2,
      tone,
    }
  })

const ROOF =
  "534 262 614 195 694 136 764 101 848 75 947 56 1059 47 1195 44 1328 48 1400 55 1492 77 1550 103 1601 132 1652 168 1699 201 1750 241 1798 267 1809 281"

const TAIL =
  "1809 281 1831 300 1847 340 1865 376 1874 432 1872 484 1866 552 1860 586 1829 620"

const NOSE =
  "534 262 450 274 330 293 235 320 175 350 106 388 / 87 403 75 423 69 452 / 35 507 27 529 29 569 36 642 40 696 44 726 58 744"

const CHIN = "58 744 182 744 350 749 550 749 685 756 805 764 915 764 953 755"

export const FRONT_ARCH =
  "953 755 964 678 973 587 987 525 1006 470 1049 427 1090 415 1133 430 1166 478 1184 540 1190 605 1186 671 1179 733"

const SKIRT = "1179 733 1399 703 1581 681 1673 668"

export const REAR_ARCH =
  "1673 668 1683 596 1691 528 1706 471 1730 424 1766 403 1800 419 1821 455 1831 497 1833 549 1829 620"

export const WINDSCREEN =
  "562 258 656 187 773 99 / 848 89 966 81 1106 79 1252 84 / 1228 155 1195 253 / 1013 252 825 253 637 255 562 258"

export const SIDE_GLASS =
  "1224 281 1247 205 1273 128 1298 88 1335 76 1382 74 1455 85 1550 121 1608 152 1656 187 1685 216 1690 231 1674 245 1652 250 / 1477 261 1346 274 1224 281"

export const FRONT_TYRE =
  "1075 443 1024 459 991 514 969 598 960 678 956 740 975 792 1020 832 1080 847 1126 826 1158 762 1173 680 1173 600 1156 520 1124 464 z"

export const REAR_TYRE =
  "1745 425 1718 446 1700 500 1690 575 1684 640 1676 690 1690 728 1740 746 1780 741 1806 706 1824 640 1829 570 1820 500 1798 446 z"

export const REAR_INNER_TYRE = "1607 682 1623 716 1652 742 1701 748"

export const FAR_TYRE =
  "105 750 125 778 160 802 200 808 290 806 330 790 362 764"

export const KIDNEYS = [
  "169 474 211 428 230 424 / 230 424 295 425 310 437 324 474 / 330 540 334 678 326 704 310 712 / 237 709 215 693 182 642 173 587 169 474",
  "341 476 379 432 397 424 / 485 424 503 436 525 470 / 529 554 525 642 / 499 689 477 711 / 386 715 365 700 352 667 / 343 569 341 476",
]

const ROWS = Array.from({ length: 10 }, (_, i) => 456 + i * 24)

// The small chrome bars behind the two frames, one row out of two shifted by half a step.

const MESH = ROWS.flatMap((y, row) => {
  const narrow = Math.max(0, (y - 600) * 0.35)

  return [
    [190 + narrow, 312],
    [360, 510 - narrow],
  ].flatMap(([from = 0, to = 0]) => {
    const step = 34
    const first = from + (row % 2) * (step / 2)

    return Array.from(
      { length: Math.floor((to - first) / step) + 1 },
      (_, i) =>
        `${Math.round(first + i * step - 6)} ${y} ${Math.round(first + i * step + 6)} ${y - 1}`
    )
  })
})

export const HEADLIGHTS = [
  "586 447 599 434 696 410 798 390 867 382 936 379 984 397 / 944 434 878 463 769 478 652 486 626 478 590 454 586 447",
  "106 395 85 405 74 425 69 452 / 91 470 135 481 160 470 175 448 / 142 419 106 395",
]

const HOOD = [
  "1163 256 1172 272 1163 300 1144 307 1036 324 942 347 881 375",
  "109 390 138 415 / 204 397 299 388 437 387 540 393 685 412",
]

const CREASES = [
  "546 388 652 324 800 279 1005 262",
  "233 390 262 350 330 307 430 280",
  "1260 413 1400 392 1521 380 1619 372 1662 390 1700 424",
  "1217 701 1268 679 1410 652 1600 624",
]

const WINDOWS = [
  WINDSCREEN,
  SIDE_GLASS,
  "1391 78 1419 143 1437 190 1448 262",
  "1411 80 1448 154 1470 201 1484 258",
  "1552 124 1579 170 1601 209 1617 252",
]

const DOORS = [
  "1225 285 1244 325 1255 387 1258 478 1259 560 1257 649",
  "1481 263 1506 307 1522 373 1522 436 1519 509 1519 575 1516 613",
  "1203 504 1220 582 1237 651 1248 662 / 1374 641 1550 612 1636 600 1654 573 1670 531 1704 432 1719 380 1721 347 1712 289 1696 274 1657 254",
  "1439 349 1446 334 1476 331 1492 342 1492 353 1476 367 1452 364 z",
  "1637 338 1644 323 1674 319 1686 330 1686 342 1672 354 1648 352 z",
]

const MIRRORS = [
  "1284 209 1324 190 1375 190 1422 203 1428 213 1419 245 1404 256 1291 251 z",
  "1317 228 1419 220",
  "506 266 499 236 520 220 572 213 566 232",
]

export const INTAKES = [
  "663 684 685 598 707 578 842 538 / 871 538 880 569 893 642 893 704 878 716 842 718 / 674 694 663 684",
  "31 532 40 536 87 583 109 620 129 682 / 73 702 49 696 / 36 623 31 532",
]

const BUMPER = [
  "108 519 98 540 120 642 146 707 164 729 200 735 346 739 510 741 547 725 576 689 620 598 647 540 / 696 532 780 514 849 512 878 528",
  "577 724 765 749 842 736 896 711",
]

const SLATS = [
  "685 620 827 610",
  "672 659 842 652",
  "681 690 849 682",
  "842 547 840 605 852 715",
  "44 602 102 614",
  "51 640 116 653",
  "55 671 124 682",
  "530 612 614 605",
  "540 658 594 656",
  "518 694 569 693",
  "128 602 171 605",
  "153 653 186 656",
  "175 682 202 685",
]

const BADGE =
  "331 420 336 407 352 401 368 406 373 419 367 431 352 437 336 432 z"

const DAYLIGHTS = [
  "724 428 766 422 / 752 441 733 468",
  "863 408 922 398 / 897 412 870 456",
  "104 412 89 414 / 88 458",
  "145 428 128 429 / 131 468",
]

export const SILHOUETTE = [ROOF, TAIL, REAR_ARCH, SKIRT, FRONT_ARCH, CHIN, NOSE]

export const CAR: readonly Stroke[] = [
  ...strokes({ from: 0, thick: 4.8, to: 0.5, tone: SILVER }, [
    ROOF,
    TAIL,
    NOSE,
    CHIN,
    FRONT_ARCH,
    SKIRT,
    REAR_ARCH,
  ]),
  ...strokes({ from: 0.2, thick: 3.4, to: 0.6, tone: SILVER }, HOOD),
  ...strokes({ from: 0.28, thick: 2.1, to: 0.66, tone: DEEP }, CREASES),
  ...strokes({ from: 0.28, thick: 3.4, to: 0.7, tone: CYAN }, WINDOWS),
  ...strokes({ from: 0.34, thick: 2.5, to: 0.74, tone: SILVER }, DOORS),
  ...strokes({ from: 0.4, thick: 3, to: 0.7, tone: SILVER }, MIRRORS),
  ...strokes({ from: 0.4, thick: 3, to: 0.8, tone: CYAN }, [
    FRONT_TYRE,
    REAR_TYRE,
    FAR_TYRE,
    REAR_INNER_TYRE,
  ]),
  ...strokes({ from: 0.45, thick: 3.2, to: 0.85, tone: SILVER }, [
    ...BUMPER,
    ...INTAKES,
  ]),
  ...strokes({ from: 0.6, thick: 1.8, to: 0.9, tone: DEEP }, SLATS),
  ...strokes({ from: 0.7, thick: 1.7, to: 0.98, tone: DEEP }, MESH),
  ...strokes({ from: 0.58, thick: 5, to: 0.92, tone: CHROME }, KIDNEYS),
  ...strokes({ from: 0.7, thick: 2, to: 0.9, tone: CHROME }, [
    BADGE,
    "352 404 352 434",
    "334 419 370 419",
  ]),
  ...strokes({ from: 0.72, thick: 3.2, to: 0.95, tone: SILVER }, HEADLIGHTS),
  ...strokes({ from: 0.8, thick: 6.5, to: 0.95, tone: RED }, [
    "1812 291 1834 303 1846 338",
  ]),
]

export const LAMPS: readonly Stroke[] = strokes(
  { from: 0.86, thick: 8, to: 1, tone: WARM },
  DAYLIGHTS
)

const SHARE = 7

const curve = (numbers: readonly number[], closed: boolean) => {
  const points: Vector3[] = []

  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push(new Vector3(numbers[i], numbers[i + 1], 0))
  }

  if (points.length < 3) {
    return points
  }

  const spans = closed ? points.length : points.length - 1

  return new CatmullRomCurve3(points, closed).getPoints(spans * SHARE)
}

const numbersOf = (text: string) => text.match(/\d+/gu)?.map(Number) ?? []

// The points of a line, close enough to each other to read as a curve.
export const pointsOf = (d: string) => {
  const runs = d.split("/").map(numbersOf)

  return runs.flatMap((run, i) => {
    const last = runs[i - 1]?.slice(-2) ?? []

    return curve([...last, ...run], d.endsWith("z")).slice(i === 0 ? 0 : 1)
  })
}
