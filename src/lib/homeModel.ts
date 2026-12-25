import {
  fetchIndex,
  getCertificates,
  getProjects,
  getRecentWriteups,
  mostRecentByDate,
} from '../../lib/content';
import { toUiProject, toUiWriteup } from './contentAdapter';
import type { Project, Writeup } from '../types';

export const HOME_WRITEUP_COUNT = 3;
export const HOME_PROJECT_COUNT = 4;

export interface HomeWriteup extends Writeup {
  level?: string;
}

export interface HomeProject extends Project {
  group?: string;
}

export interface HomeContent {
  writeups: HomeWriteup[];
  projects: HomeProject[];
  writeupTotal: number;
  projectTotal: number;
  certificateTotal: number;
}

export const loadHomeContent = async (): Promise<HomeContent> => {
  const [allWriteups, recentWriteups, allProjects, allCertificates] = await Promise.all([
    fetchIndex(),
    getRecentWriteups(HOME_WRITEUP_COUNT),
    getProjects(),
    getCertificates(),
  ]);
  const featured = mostRecentByDate(allProjects, HOME_PROJECT_COUNT);
  return {
    writeups: recentWriteups.map((item) => ({
      ...toUiWriteup(item),
      ...(item.level !== undefined ? { level: item.level } : {}),
    })),
    projects: featured.map((item, idx) => ({
      ...toUiProject(item, idx + 1),
      ...(item.group !== undefined ? { group: item.group } : {}),
    })),
    writeupTotal: allWriteups.length,
    projectTotal: allProjects.length,
    certificateTotal: allCertificates.length,
  };
};
