import {scormBuilderApi as api} from "./builderHttp";
export const courseApi = {create:api.createCourse, get:api.getCourseById, update:api.updateCourse, list:api.getCourses};
