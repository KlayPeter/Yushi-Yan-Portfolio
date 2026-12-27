import { CASE_EMBLEM_SVG } from '../data/caseSkins';

interface CaseMarkProps {
  caseKey: string;
}

export function CaseMark({ caseKey }: CaseMarkProps) {
  const markup = CASE_EMBLEM_SVG[caseKey];
  if (!markup) return null;

  return (
    <svg
      className="case-mark"
      viewBox="0 0 80 40"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2.6"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
