export const programKeys = {
  all: ['programs'] as const,
  curriculumList: () => [...programKeys.all, 'curriculums', 'list'] as const,
  modules: () => [...programKeys.all, 'modules'] as const,
  modulesForDomain: (domainCode: string) =>
    [...programKeys.modules(), 'for-domain', domainCode] as const,
  ues: () => [...programKeys.all, 'ues'] as const,
  uesForModule: (moduleCode: string) =>
    [...programKeys.ues(), 'for-module', moduleCode] as const,
}
