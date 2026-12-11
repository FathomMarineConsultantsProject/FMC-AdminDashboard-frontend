import type { ScormCourse, AuthoringCourse } from '../types/course.types';
import { asArray, asRecord, asText, blockKey, SUPPORTED_BLOCK_KEYS, resolveAsset } from './contentSchema';
import { getAssessmentSettings, validateSelection } from './assessmentEngine';
export interface ValidationIssue { code: string; path: string; message: string }
export function validateCourseContent(course: ScormCourse | AuthoringCourse, authoring = false) {
    const errors: ValidationIssue[] = [], warnings: ValidationIssue[] = [];
    const error = (code: string,path: string,message: string) => errors.push({code,path,message});
    if (!course.course_id || !course.title?.trim()) error('INVALID_COURSE','course','Course ID and title are required.');
    if (!course.lessons.length) error('EMPTY_COURSE','lessons','At least one lesson is required.');
    const assetIds = new Set<string>(), lessonIds = new Set<string>(), blockIds = new Set<string>(), questionIds = new Set<string>();
    for (const asset of course.assets) {
        if (assetIds.has(asset.asset_id)) error('DUPLICATE_ASSET',`assets.${asset.asset_id}`,'Duplicate asset ID.');
        assetIds.add(asset.asset_id);
        if (!resolveAsset(course,asset.asset_id)) warnings.push({ code:'ASSET_URL_UNAVAILABLE',path:`assets.${asset.asset_id}`,message:'Asset URL/path is unavailable.' });
    }
    if (!course.cover_asset_id) warnings.push({code:'MISSING_COVER',path:'course.cover_asset_id',message:'Course cover is recommended.'});
    else if (!assetIds.has(course.cover_asset_id)) error('MISSING_ASSET','course.cover_asset_id','Cover asset is missing.');
    for (const lesson of course.lessons) {
        const path = `lessons.${lesson.lesson_id}`;
        if (lessonIds.has(lesson.lesson_id)) error('DUPLICATE_LESSON',path,'Duplicate lesson ID.');
        lessonIds.add(lesson.lesson_id);
        if (lesson.lesson_type === 'learning' && !lesson.blocks.length) error('EMPTY_LEARNING_LESSON',path,'Learning lesson must contain content blocks.');
        if (lesson.lesson_type === 'assessment') {
            if (lesson.blocks.length) error('ASSESSMENT_HAS_BLOCKS',path,'Assessment lessons cannot contain learning blocks.');
            if (authoring) {
                const l = (course as AuthoringCourse).lessons.find(item => item.lesson_id === lesson.lesson_id)!;
                try { getAssessmentSettings(l); } catch { error('INVALID_ASSESSMENT_SETTINGS',path,'Invalid assessment settings.'); }
                if (!l.questions?.length) error('EMPTY_ASSESSMENT',path,'Assessment questions are required.');
                for (const q of l.questions ?? []) {
                    const qp = `${path}.questions.${q.question_id}`;
                    if (questionIds.has(q.question_id)) error('DUPLICATE_QUESTION',qp,'Duplicate question ID.');
                    questionIds.add(q.question_id);
                    try {
                        if (!q.question_text?.trim() || q.options.length < 2 || !q.correct_answer.length || !Number.isFinite(Number(q.marks)) || Number(q.marks) <= 0 || new Set(q.options.map(o => o.id)).size !== q.options.length) throw new Error();
                        validateSelection(q.correct_answer,q.options,q.question_type);
                    } catch { error('INVALID_QUESTION',qp,'Invalid question or answer configuration.'); }
                    for (const id of [q.image_asset_id ?? q.settings?.image_asset_id,...q.options.map(o => o.asset_id)]) if (id && !assetIds.has(id)) error('MISSING_ASSET',qp,'Question image is missing.');
                }
            } else if (lesson.total_questions === 0) error('EMPTY_ASSESSMENT',path,'Assessment questions are required.');
        }
        for (const b of lesson.blocks) {
            const bp = `${path}.blocks.${b.block_id}`, c = b.content ?? {};
            if (blockIds.has(b.block_id)) error('DUPLICATE_BLOCK',bp,'Duplicate block ID.');
            blockIds.add(b.block_id);
            if (!SUPPORTED_BLOCK_KEYS.has(blockKey(b))) error('UNSUPPORTED_BLOCK',bp,'Unsupported block type or variant.');
            const linked = new Set(b.assets.map(a => a.asset_id));
            for (const id of linked) if (!resolveAsset(course,id)) error('MISSING_ASSET',bp,'Linked asset is unavailable.');
            if (b.block_type === 'text' && ![c.heading,c.paragraph,c.text].some(v => asText(v).trim())) error('EMPTY_TEXT',bp,'Text content is required.');
            if (b.block_type === 'list' && !asArray(c.items).length) error('EMPTY_LIST',bp,'List items are required.');
            if (b.block_type === 'interactive' && !asArray(b.block_variant === 'flashcard' ? c.cards : c.items).length) error('EMPTY_INTERACTION',bp,'Interactive items are required.');
            if (b.block_type === 'image' || b.block_type === 'media' || b.block_variant === 'hotspot') {
                const kind = b.block_type === 'media' ? b.block_variant : 'image';
                if (![...linked].some(id => course.assets.some(a => a.asset_id === id && a.asset_type === kind))) error('MISSING_MEDIA',bp,`A linked ${kind} asset is required.`);
            }
            if (b.block_type === 'knowledge_check') {
                const options = asArray(c.options).map(asRecord).map(o => ({ id: asText(o.id) }));
                try {
                    if (!asText(c.question).trim() || options.length < 2 || options.some(o => !o.id) || new Set(options.map(o => o.id)).size !== options.length) throw new Error();
                    if (authoring) { const key = c.correct_answer; if (!Array.isArray(key) || !key.length || key.some(id => typeof id !== 'string')) throw new Error(); validateSelection(key,options,b.block_variant); }
                } catch { error('INVALID_KNOWLEDGE_CHECK',bp,'Invalid knowledge-check configuration.'); }
            }
        }
    }
    return { valid: errors.length === 0, errors, warnings };
}
