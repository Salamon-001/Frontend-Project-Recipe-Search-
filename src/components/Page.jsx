export default function Page({ eyebrow = 'Recipe Finder', title, description, children }) {
  return (
    <section className="page" aria-labelledby="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1 id="page-title">{title}</h1>
      <p className="page-description">{description}</p>
      {children}
    </section>
  );
}
