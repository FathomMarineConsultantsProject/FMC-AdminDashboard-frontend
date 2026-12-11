export interface Scorm12Api {
    LMSInitialize(argument: string): string | boolean;
    LMSGetValue(element: string): string;
    LMSSetValue(element: string, value: string): string | boolean;
    LMSCommit(argument: string): string | boolean;
    LMSFinish(argument: string): string | boolean;
    LMSGetLastError(): string;
    LMSGetErrorString(errorCode: string): string;
    LMSGetDiagnostic(errorCode: string): string;
}
export type ScormWindow = Window & { API?: Scorm12Api };
export type ScormLessonStatus = 'passed' | 'completed' | 'failed' | 'incomplete' | 'browsed' | 'not attempted';
export type ScormExitStatus = '' | 'suspend' | 'logout' | 'time-out';
export type ScormLessonMode = 'normal' | 'browse' | 'review';
