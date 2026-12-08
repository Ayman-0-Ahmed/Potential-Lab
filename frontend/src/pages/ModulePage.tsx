export default function ModulePage({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground mt-2">
        Engine not wired yet. This page will talk to the dispatcher.
      </p>
    </div>
  );
}