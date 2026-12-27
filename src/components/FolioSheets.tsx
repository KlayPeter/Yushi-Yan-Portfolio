import { Fragment } from 'react';
import { ASSETS } from '../data/mediaPaths';
import { BOOK_COVER_PLATE, CASE_CHAPTERS, PROJECT_SHEETS } from '../data/projectSheets';
import { CaseMark } from './CaseMark';

interface FolioSheetsProps {
  caseKey: string;
}

/**
 * Renders original high-resolution portfolio plates with native lazy loading,
 * explicit dimensions (preventing CLS), and per-project chapter dividers.
 */
export function FolioSheets({ caseKey }: FolioSheetsProps) {
  const list = PROJECT_SHEETS[caseKey];
  if (!list || list.length === 0) return null;

  const isGame = caseKey.startsWith('g');
  const excludedCover = isGame ? list[0][0] : BOOK_COVER_PLATE[caseKey] ?? 0;
  const plates = list.filter(([plateId]) => plateId !== excludedCover);
  const chapters = CASE_CHAPTERS[caseKey] ?? {};

  let chapterCounter = 0;

  return (
    <section className="folio-sheets" aria-label="Original portfolio plates">
      {plates.map(([plateId, width, height]) => {
        const chapterTitle = chapters[plateId];
        const chapterNum = chapterTitle ? String(++chapterCounter).padStart(2, '0') : null;

        return (
          <Fragment key={`${caseKey}-${plateId}`}>
            {chapterTitle && (
              <h2 className="case-chapter">
                <small>{chapterNum}</small>
                {chapterTitle}
                <i />
                <CaseMark caseKey={caseKey} />
              </h2>
            )}
            <img
              src={ASSETS.plateUrl(plateId)}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              alt={`原作品集 · 第 ${isGame ? plateId - 100 : plateId} 页`}
              data-print={plateId}
            />
          </Fragment>
        );
      })}
    </section>
  );
}
