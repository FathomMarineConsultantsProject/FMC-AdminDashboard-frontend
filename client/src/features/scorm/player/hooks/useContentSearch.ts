import { useMemo,useState } from 'react';
import type { ScormCourse,ScormLesson,ScormBlock } from '../types/course.types';
export interface ContentSearchResult {lessonId:string;blockId:string|null;title:string;preview:string}
const FIELDS=new Set(['heading','paragraph','text','title','description','label','caption','items','cards','front','back','sections','tabs','events','steps','content']);
function extract(value:unknown):string{
    if(typeof value==='string')return value;
    if(Array.isArray(value))return value.map(extract).join(' ');
    if(value&&typeof value==='object')return Object.entries(value).filter(([k])=>FIELDS.has(k)).map(([,v])=>extract(v)).join(' ');
    return '';
}
export function searchCourse(course:ScormCourse,query:string,canNavigate:(lesson:ScormLesson)=>boolean,canOpenBlock:(lesson:ScormLesson,block:ScormBlock)=>boolean):ContentSearchResult[]{
    const term=query.trim().toLowerCase();if(term.length<2)return [];
    const results:ContentSearchResult[]=[];
    function add(lesson:ScormLesson,blockId:string|null,text:string){
        const i=text.toLowerCase().indexOf(term);if(i<0)return;
        const start=Math.max(0,i-35),end=Math.min(text.length,i+term.length+80);
        results.push({lessonId:lesson.lesson_id,blockId,title:lesson.title,preview:(start?'…':'')+text.slice(start,end)+(end<text.length?'…':'')});
    }
    for(const lesson of course.lessons){
        if(!canNavigate(lesson))continue;
        add(lesson,null,`${lesson.title} ${lesson.description??''}`);
        if(lesson.lesson_type==='assessment')continue;
        for(const block of lesson.blocks)if(block.block_type!=='knowledge_check'&&canOpenBlock(lesson,block))add(lesson,block.block_id,extract(block.content));
    }
    return results;
}
export function useContentSearch(course:ScormCourse|null,canNavigate:(lesson:ScormLesson)=>boolean,canOpenBlock:(lesson:ScormLesson,block:ScormBlock)=>boolean){
    const [query,setQuery]=useState('');
    const results=useMemo(()=>course?searchCourse(course,query,canNavigate,canOpenBlock):[],[course,query,canNavigate,canOpenBlock]);
    return {query,setQuery,results,clear:()=>setQuery('')};
}
