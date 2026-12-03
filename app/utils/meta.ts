import type { MetaDescriptor } from 'react-router';
import { getAppName } from '@/lib/env';

export function buildMeta(params?: {
  title?: string;
  description?: string;
}): MetaDescriptor[] {
  const appName = getAppName();
  const title = params?.title ? `${params.title} | ${appName}` : appName;
  const description = params?.description ?? `${appName} web application`;

  return [
    { title },
    { name: 'description', content: description },
  ];
}
