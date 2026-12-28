import Image from "next/image";
import { portfolioData } from "@/data/portfolio";

const galleryProjects = portfolioData.projects.filter((project) => project.image);

const galleryColumns = [
  [...galleryProjects, ...galleryProjects],
  [...galleryProjects.slice(2), ...galleryProjects, ...galleryProjects.slice(0, 2)],
  [...galleryProjects.slice(1), ...galleryProjects, ...galleryProjects.slice(0, 1)],
];

export function HeroGallery() {
  return (
    <div className="hero-gallery" aria-hidden="true">
      <div className="hero-gallery__wash" />
      <div className="hero-gallery__track">
        {galleryColumns.map((column, columnIndex) => (
          <div
            key={`gallery-column-${columnIndex}`}
            className={`hero-gallery__column hero-gallery__column--${columnIndex + 1}`}
          >
            {column.map((project, imageIndex) => (
              <div className="hero-gallery__card" key={`${project.id}-${columnIndex}-${imageIndex}`}>
                <Image
                  src={project.image!}
                  alt=""
                  fill
                  preload={columnIndex === 0 && imageIndex === 0}
                  sizes="(max-width: 768px) 42vw, 24vw"
                  loading={columnIndex === 0 && imageIndex === 0 ? "eager" : "lazy"}
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
