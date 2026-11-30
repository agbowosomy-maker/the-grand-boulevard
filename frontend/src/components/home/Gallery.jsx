function Gallery({ images = [] }) {
    if (!images.length) {
        return null;
    }

    return (
        <section className="gallery-section section-padding">
            <div className="section-heading">
                <span>A LOOK AROUND</span>
                <h2>A taste of the Boulevard.</h2>
            </div>

            <div className="gallery-grid">
                {images.map((image) => (
                    <figure key={image.id} className="gallery-item">
                        <img
                            src={image.image}
                            alt={image.description || image.title}
                            loading="lazy"
                        />
                        <figcaption>{image.title}</figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}

export default Gallery;