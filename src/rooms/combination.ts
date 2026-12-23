export const nextLit = (lit: number, place: number) => {
  if (place < lit) {
    return lit
  }

  return place === lit ? lit + 1 : 0
}

export const shuffled = (count: number, random = Math.random) => {
  const places = Array.from({ length: count }, (_, i) => i)
    .map((place) => ({ place, rank: random() }))
    .toSorted((a, b) => a.rank - b.rank)
    .map(({ place }) => place)

  // The wall never opens on its own answer.
  return places.every((place, i) => place === i) ? places.toReversed() : places
}
