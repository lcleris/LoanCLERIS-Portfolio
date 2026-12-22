interface Photo {
  id: string
  src: string
}

interface PhotoBackdropProps {
  // A change of `selected` made from the keyboard is instant, like the card of the experience tabs.
  instant?: boolean
  photos: readonly Photo[]
  // The id of the photo that shows. Any other id, or null, shows none.
  selected: string | null
}

// DESIGN.md, "Layout", "Photo backdrop". One layer per photo, all stacked: the one that turns off
// fades out in 110ms while the one that turns on waits for it, then fades in over 320ms. Each
// layer holds the photo twice, sharp and blurred, from one URL, so it is downloaded once.
export const PhotoBackdrop = ({
  instant = false,
  photos,
  selected,
}: PhotoBackdropProps) => (
  <div
    aria-hidden="true"
    className="group/photo photo-fade-x pointer-events-none absolute -z-1 overflow-hidden max-wide:inset-x-0 max-wide:bottom-0 max-wide:h-64 wide:inset-0"
    data-instant={instant ? "" : undefined}
  >
    {photos.map(({ id, src }) => (
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-110 ease-out group-data-instant/photo:transition-none motion-reduce:transition-none data-on:delay-110 data-on:duration-320 data-on:opacity-50"
        data-on={id === selected ? "" : undefined}
        key={id}
      >
        <img
          alt=""
          className="photo-img photo-sharp absolute size-full object-cover"
          decoding="async"
          loading="lazy"
          src={src}
        />
        <div className="photo-blur absolute -inset-6">
          <img
            alt=""
            className="photo-img size-full object-cover"
            decoding="async"
            loading="lazy"
            src={src}
          />
        </div>
      </div>
    ))}
  </div>
)
