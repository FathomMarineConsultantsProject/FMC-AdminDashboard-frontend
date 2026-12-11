import { useCallback,useEffect,useRef } from 'react';
import type { ScormLesson } from '../types/course.types';
interface Bookmark { lessonId: string; blockId: string | null }
interface BookmarkOptions { lesson: ScormLesson | null; enabled: boolean; saveBookmark: (lessonId:string,blockId:string|null)=>Promise<void>; onError?: (error:unknown)=>void; debounceMs?:number; rootId?:string }
/** Tracks the visible block; caller must flush before changing lessons or exiting. */
export function useBookmark({lesson,enabled,saveBookmark,onError,debounceMs=750,rootId='scorm-content'}:BookmarkOptions) {
    const queued=useRef<Bookmark|null>(null), timer=useRef<number|null>(null), inFlight=useRef<Promise<void>|null>(null);
    const callbacks=useRef({saveBookmark,onError});
    useEffect(()=>{callbacks.current={saveBookmark,onError};},[saveBookmark,onError]);
    const lastSaved=useRef<string|null>(null);
    const flush=useCallback(async()=>{
        if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null;}
        if(inFlight.current) await inFlight.current;
        while(queued.current){
            const bookmark=queued.current; queued.current=null;
            const key=`${bookmark.lessonId}:${bookmark.blockId??''}`;
            if(key===lastSaved.current) continue;
            const write=callbacks.current.saveBookmark(bookmark.lessonId,bookmark.blockId).then(()=>{lastSaved.current=key;});
            inFlight.current=write;
            try{await write;}finally{inFlight.current=null;}
        }
    },[]);
    const schedule=useCallback((lessonId:string,blockId:string|null)=>{
        if(!enabled)return;
        queued.current={lessonId,blockId};
        if(timer.current!==null)window.clearTimeout(timer.current);
        timer.current=window.setTimeout(()=>{timer.current=null;void flush().catch(error=>callbacks.current.onError?.(error));},debounceMs);
    },[enabled,debounceMs,flush]);
    useEffect(()=>{
        if(!enabled||!lesson||typeof IntersectionObserver==='undefined')return;
        const root=document.getElementById(rootId); if(!root)return;
        let observer:IntersectionObserver|null=null;
        const ratios=new Map<Element,number>();
        const bind=()=>{
            observer?.disconnect(); ratios.clear();
            observer=new IntersectionObserver(entries=>{
                for(const entry of entries){if(entry.isIntersecting)ratios.set(entry.target,entry.intersectionRatio);else ratios.delete(entry.target);}
                const top=[...ratios.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0];
                if(top){const id=top.id.slice('block-'.length);if(lesson.blocks.some(b=>b.block_id===id))schedule(lesson.lesson_id,id);}
            },{root,threshold:[0,.25,.5,.75,1]});
            for(const block of lesson.blocks){const el=document.getElementById(`block-${block.block_id}`);if(el&&root.contains(el))observer.observe(el);}
        };
        bind(); const mutations=new MutationObserver(bind); mutations.observe(root,{childList:true,subtree:true});
        return()=>{observer?.disconnect();mutations.disconnect();if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null;}};
    },[lesson,enabled,rootId,schedule]);
    const restoreBookmark=useCallback((blockId:string|null)=>{
        const root=document.getElementById(rootId);
        if(!blockId){root?.scrollTo({top:0});return true;}
        const target=document.getElementById(`block-${blockId}`);if(!target||!root?.contains(target))return false;
        target.scrollIntoView({block:'start',behavior:'auto'});return true;
    },[rootId]);
    return {schedule,flush,restoreBookmark};
}
