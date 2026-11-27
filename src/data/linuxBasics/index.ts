import { subtopic1Data, subtopic1Components } from './subtopic1Data';
import { subtopic2Data, subtopic2Components } from './subtopic2Data';
import { subtopic3Data, subtopic3Components } from './subtopic3Data';
import { subtopic4Data, subtopic4Components } from './subtopic4Data';
import { subtopic5Data, subtopic5Components } from './subtopic5Data';
import { subtopic6Data, subtopic6Components } from './subtopic6Data';
import { SubtopicData, ComponentDetail } from './types';

export * from './types';
export { subtopic1Data, subtopic2Data, subtopic3Data, subtopic4Data, subtopic5Data, subtopic6Data };

export const topic01Subtopics: SubtopicData[] = [
  subtopic1Data,
  subtopic2Data,
  subtopic3Data,
  subtopic4Data,
  subtopic5Data,
  subtopic6Data
];

export const allTopic01Components: Record<string, ComponentDetail> = {
  ...subtopic1Components,
  ...subtopic2Components,
  ...subtopic3Components,
  ...subtopic4Components,
  ...subtopic5Components,
  ...subtopic6Components
};

export function getSubtopicById(id: string): SubtopicData | undefined {
  return topic01Subtopics.find(s => s.id === id);
}

export function getComponentById(id: string): ComponentDetail | undefined {
  return allTopic01Components[id];
}
