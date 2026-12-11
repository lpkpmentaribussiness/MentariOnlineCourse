export default function CourseLoading() {
  return (
    <main className="public-page" aria-busy="true" aria-label="Memuat detail kursus">
      <section className="course-hero shell">
        <div className="skeleton skeleton-eyebrow" style={{ marginBottom: 40 }} />
        <div className="course-hero-grid">
          <div>
            <div className="skeleton skeleton-eyebrow" />
            <div className="skeleton skeleton-title" style={{ height: 64, width: "80%" }} />
            <div className="skeleton skeleton-line" style={{ marginTop: 24, width: "90%" }} />
            <div className="skeleton skeleton-line" style={{ marginTop: 10, width: "70%" }} />
          </div>
          <div className="skeleton skeleton-card" style={{ height: 320 }} />
        </div>
      </section>
    </main>
  );
}
