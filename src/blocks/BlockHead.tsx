import SectionLabel from '@/components/ui/SectionLabel';

/** Label, title and short text above a section, shared by the service page blocks. */
export default function BlockHead({ label, title, text }: { label?: string; title: string; text?: string }) {
  return (
    <>
      {label && <SectionLabel>{label}</SectionLabel>}
      <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.2fr_0.8fr]">
        <h2 className="h-lg m-0">{title}</h2>
        {text && <p className="m-0 text-[1.08rem] leading-[1.7] text-ink/75">{text}</p>}
      </div>
    </>
  );
}
