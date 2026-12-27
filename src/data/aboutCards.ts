import type { AboutCardData } from '../types/portfolio';
import { ASSETS } from './mediaPaths';

export const ABOUT_CARDS: AboutCardData[] = [
  {
    id: 1,
    title: '教育背景',
    coverImg: ASSETS.about.whiteBack,
    detailFaceImg: './assets/about/education.svg',
    modalPages: ['./assets/about/details/education.svg'],
  },
  {
    id: 2,
    title: '实习经历',
    coverImg: ASSETS.about.redBack,
    detailFaceImg: './assets/about/internship.svg',
    modalPages: [
      './assets/about/details/internship-1.svg',
      './assets/about/details/internship-2.svg',
    ],
  },
  {
    id: 3,
    title: '校园经历',
    coverImg: ASSETS.about.whiteBack,
    detailFaceImg: './assets/about/campus.svg',
    modalPages: ['./assets/about/details/campus.svg'],
  },
  {
    id: 4,
    title: '项目经历',
    coverImg: ASSETS.about.redBack,
    detailFaceImg: './assets/about/projects.svg',
    modalPages: [
      './assets/about/details/projects-1.svg',
      './assets/about/details/projects-2.svg',
    ],
  },
  {
    id: 5,
    title: '技能特长',
    coverImg: ASSETS.about.whiteBack,
    detailFaceImg: './assets/about/skills.svg',
    modalPages: ['./assets/about/details/skills.svg'],
  },
];
