const GalleryThumb = ({ image, index, onOpen, className = "", imgClassName = "aspect-[4/3]" }) => (
  <button
    type="button"
    onClick={() => onOpen(index)}
    aria-label={
      image.description
        ? `View image ${index + 1}: ${image.description}`
        : `View image ${index + 1}`
    }
    className={`group relative block w-full overflow-hidden rounded-xs shadow-md cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-800 focus-visible:ring-offset-2 ${className}`}>
    <img
      src={image.imageUrl}
      alt={image.description || "Campus Image"}
      loading="lazy"
      className={`${imgClassName} w-full object-cover transition-transform duration-300 group-hover:scale-105`}
    />
    <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />
  </button>
);

export default GalleryThumb;
