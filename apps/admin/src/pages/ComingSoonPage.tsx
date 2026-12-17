import { Card, Ornament } from '@ashram/ui';

/** Placeholder for admin sections planned in later prototype versions. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <Card className="mt-8 text-center">
        <Ornament className="mb-5" />
        <p className="text-sand-800 text-lg">
          This section is planned for a future prototype version.
        </p>
        <p className="text-sand-600 mt-2">
          Screens for adding, editing and publishing content will appear here.
        </p>
      </Card>
    </div>
  );
}
