export interface ShareSettings { site: string; projectId: string; apiKey: string; firestore?: string }
export function createShareService(settings: ShareSettings): (request: Request) => Promise<Response>;
