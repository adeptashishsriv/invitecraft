import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { createBlankDocument, fromPageOne } from '@/features/editor/document';
import { loadDocumentAssets } from '@/features/editor/assets';
import { renderToCanvas } from '@/features/editor/fabricObjects';
import { editLock } from '@/features/account/sync';
import { getDesign, saveDesign } from '@/services/storageService';
import { syncEverything } from '@/store/accountStore';
import { currentUserId } from '@/features/account/session';
import { getTemplate, loadTemplateDocument } from '@/services/templateService';
import { accountsEnabled } from '@/data/site';
import { useEditorStore } from '@/store/editorStore';
import type { CardDocument } from '@/types';
import { createId } from '@/utils';

const AUTOSAVE_DELAY = 1200;
const ACCOUNT_WAIT = 4000;

export async function makeThumbnail(source: CardDocument): Promise<string> {
  const doc = fromPageOne(source);
  await loadDocumentAssets(doc).catch(() => undefined);
  return renderToCanvas(doc, 420 / Math.max(doc.width, doc.height), { placeholders: true }).toDataURL('image/jpeg', 0.82);
}

let saving: Promise<boolean> = Promise.resolve(true);

/** Write the open design to IndexedDB. Resolves to whether it worked. */
export function saveCurrentDesign(): Promise<boolean> {
  saving = saving.then(async () => {
    const s = useEditorStore.getState();
    const { revision, document, designId, name, templateId } = s;
    if (s.saveState === 'saved') return true;
    s.setSaveState('saving');
    try {
      await saveDesign({ id: designId, name: name.trim() || 'Untitled invitation', templateId, document, thumbnail: await makeThumbnail(document) });
      const now = useEditorStore.getState();
      if (now.designId === designId) now.setSaveState(now.revision === revision ? 'saved' : 'dirty');
      return true;
    } catch (error) {
      useEditorStore.getState().setSaveState('error');
      toast.error(error instanceof Error ? error.message : 'This design could not be saved.', { id: 'save-error' });
      return false;
    }
  });
  return saving;
}

/** Opens the design named in the address, and saves it as it changes. */
export function useDesignSession() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const templateId = params.get('template');
  const designId = params.get('design');

  useEffect(() => {
    // The address changes after the first save; that design is already open.
    if (designId && useEditorStore.getState().designId === designId) return;
    let current = true;
    setStatus('loading');
    void (async () => {
      try {
        const { load } = useEditorStore.getState();
        if (designId) {
          // It may have been changed, or made, on another device. Do not wait long.
          if (accountsEnabled && currentUserId()) {
            await Promise.race([syncEverything(), new Promise((resolve) => { setTimeout(resolve, ACCOUNT_WAIT); })]);
          }
          const saved = await getDesign(designId);
          if (!current) return;
          if (!saved) return setStatus('missing');
          load(saved.document, { designId: saved.id, name: saved.name, templateId: saved.templateId }, true);
        } else if (templateId) {
          const template = getTemplate(templateId);
          if (!template) return setStatus('missing');
          const document = await loadTemplateDocument(templateId);
          if (!current) return;
          load(document, { designId: createId(), name: template.name, templateId });
        } else {
          load(createBlankDocument(), { designId: createId(), name: 'Untitled invitation', templateId: null });
        }
        setStatus('ready');
      } catch {
        if (current) setStatus('missing');
      }
    })();
    return () => { current = false; };
  }, [templateId, designId]);

  // While a design is open, changes from other devices must not replace it.
  const openId = useEditorStore((s) => s.designId);
  useEffect(() => {
    if (!openId || !navigator.locks) return;
    let release = () => {};
    const closed = new Promise<void>((resolve) => { release = resolve; });
    void navigator.locks.request(editLock(openId), { mode: 'shared' }, () => closed);
    return release;
  }, [openId]);

  // The router hands out a new setter after every address change. Saving must
  // not restart when that happens, so keep the latest one to hand instead.
  const setAddress = useRef(setParams);
  useEffect(() => { setAddress.current = setParams; }, [setParams]);

  const save = useCallback(async () => {
    const ok = await saveCurrentDesign();
    const id = useEditorStore.getState().designId;
    if (ok && new URLSearchParams(window.location.search).get('design') !== id) setAddress.current({ design: id }, { replace: true });
    return ok;
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useEditorStore.subscribe((state, previous) => {
      if (state.saveState !== 'dirty' || state.revision === previous.revision) return;
      clearTimeout(timer);
      timer = setTimeout(() => void save(), AUTOSAVE_DELAY);
    });
    const flush = () => {
      if (document.visibilityState === 'hidden' && useEditorStore.getState().saveState === 'dirty') void saveCurrentDesign();
    };
    const warn = (event: BeforeUnloadEvent) => {
      const { saveState } = useEditorStore.getState();
      if (saveState === 'dirty' || saveState === 'saving' || saveState === 'error') event.preventDefault();
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('beforeunload', warn);
    return () => {
      unsubscribe();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('beforeunload', warn);
      if (useEditorStore.getState().saveState === 'dirty') void saveCurrentDesign();
      // Forget the open design, so that coming back loads a fresh copy.
      useEditorStore.setState({ designId: '' });
    };
  }, [save]);

  return { status, save };
}
