/**
 * 연말 종합 액땜 프로그램 — 통합 엔진 진입점
 */
import { yearToGanZhi } from './calendar.js';
import { calculateSaju, ELEMENTS, ELEMENTS_HANJA, ELEMENT_COLORS, SHICHEN_LIST } from './saju.js';
import { analyzeHazards, HAZARD_CATALOG, HAZARD_MAP } from './hazards.js';
import {
  prescribeVaccine,
  computeCoverage,
  buildVaccinationSchedule,
  PACE_OPTIONS,
  REMEDY_CATALOG
} from './vaccine.js';

export {
  yearToGanZhi,
  calculateSaju,
  analyzeHazards,
  prescribeVaccine,
  computeCoverage,
  buildVaccinationSchedule,
  PACE_OPTIONS,
  ELEMENTS,
  ELEMENTS_HANJA,
  ELEMENT_COLORS,
  SHICHEN_LIST,
  HAZARD_CATALOG,
  HAZARD_MAP,
  REMEDY_CATALOG
};

/**
 * 생년월일·시간 및 옵션을 받아 사주 분석 -> 액운 항원 프로파일 -> 혼합 백신 처방까지 일괄 실행
 */
export function runFullDiagnosis(birthInput, vaccineOptions = {}) {
  const saju = calculateSaju(birthInput);
  const hazards = analyzeHazards(saju);
  const vaccine = prescribeVaccine(saju, hazards, vaccineOptions);
  return { saju, hazards, vaccine };
}
