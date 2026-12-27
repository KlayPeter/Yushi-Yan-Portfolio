export type CaseSkinKey =
  | 'b0'
  | 'b1'
  | 'b2'
  | 'b3'
  | 'b4'
  | 'b5'
  | 'b6'
  | 'g0'
  | 'g1'
  | 'g2'
  | 'g3'
  | 'i0'
  | 'i1'
  | 'i2';

export interface TrailImageItem {
  src: string;
  width: number;
  height: number;
}

export interface AboutCardData {
  id: number;
  title: string;
  coverImg: string;
  detailFaceImg: string;
  modalPages: string[];
}

export interface ShelfProject {
  id: number;
  caseKey: 'b0' | 'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'b6';
  title: string;
  enSub: string;
  sub: string;
  year: string;
  badgeYear: string;
  type: string;
  categoryLabel: string;
  role: string;
  glyph: string;
  dark: boolean;
  zh: boolean;
  coverImg: string;
  spineSub: string;
  tags: string[];
  overview: string;
  process: string;
}

export interface GameProject {
  id: number;
  caseKey: 'g0' | 'g1' | 'g2' | 'g3';
  num: string;
  title: string;
  year: string;
  discipline: string;
  tag: string;
  subtitle: string;
  summary: string;
  scope: string;
  status: string;
  role: string;
  overview: string;
  process: string;
  poster: string;
  /** External video path under public/media/ (null if no video planned) */
  video: string | null;
}

export interface InstallationProject {
  id: number;
  caseKey: 'i0' | 'i1' | 'i2';
  year: string;
  title: string;
  label: string;
  enSubtitle: string;
  desc: string;
  bgClass: string;
  studyImg: string;
  delay: number;
}

export interface RadialGalleryItem {
  deg: 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;
  kind: 'image' | 'video';
  src?: string;
  poster?: string;
  alt: string;
}

export type SheetEntry = [plateId: number, width: number, height: number];

export interface CaseSkinConfig {
  paper: string;
  ink2: string;
  soft: string;
  tone: string;
  pop: string;
  contrast: string;
  curve: string;
  face: string;
}

export type PortfolioSectionKey =
  | 'about'
  | 'shelf'
  | 'game'
  | 'installation'
  | 'gallery'
  | 'contact'
  | 'manifesto';

export type GuideMood =
  | 'hello'
  | 'tour'
  | 'joy'
  | 'flip'
  | 'read'
  | 'look'
  | 'thanks'
  | 'show'
  | 'picked'
  | 'turn';
