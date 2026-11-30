import raw from '@content';
import type { Content } from '../types';

const C = raw as unknown as Content;
export default C;

export const chapterName = (id: string) => C.CH.find((c) => c.id === id)?.name ?? id;
export const totalHours = C.CH.reduce((s, c) => s + c.h, 0);
