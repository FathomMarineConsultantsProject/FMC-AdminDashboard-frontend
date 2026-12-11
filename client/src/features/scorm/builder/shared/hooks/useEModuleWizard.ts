import {useState} from "react";import type {WizardStep} from "../types/wizard.types";
export function useEModuleWizard(){const [step,setStep]=useState<WizardStep>(1);return {step,previous:()=>setStep(s=>Math.max(1,s-1) as WizardStep),next:()=>setStep(s=>Math.min(7,s+1) as WizardStep)};}
