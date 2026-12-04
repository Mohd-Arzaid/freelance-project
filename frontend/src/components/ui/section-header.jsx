export default function SectionHeader({ title, subTitle }) {
  return (
    <div className="mx-auto max-w-2xl py-8 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {subTitle ? (
        <p className="mt-4 px-6 text-base leading-7 text-muted-foreground sm:text-lg">
          {subTitle}
        </p>
      ) : null}
    </div>
  );
}
