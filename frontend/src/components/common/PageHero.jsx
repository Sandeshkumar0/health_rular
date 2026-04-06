import MesysLogo from './MesysLogo';

export default function PageHero({ title, subtitle }) {
  return (
    <section className="page-hero">
      <div className="page-container page-hero__inner">
        <MesysLogo size="md" className="page-hero__logo" />
        <div>
          <h1>{title}</h1>
          {subtitle ? <p className="page-hero__subtitle">{subtitle}</p> : null}
        </div>
      </div>
    </section>
  );
}
