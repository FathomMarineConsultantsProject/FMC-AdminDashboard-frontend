import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import type { WizardForm } from "../shared/types/wizard.types";
import { emptyForm } from "../shared/utils/mapCourseToForm";
interface Context {
    form: WizardForm;
    current: () => WizardForm;
    update: (fn: (f: WizardForm) => WizardForm) => void;
    baseline: () => WizardForm;
    commit: (fn: (f: WizardForm) => WizardForm) => void;
    load: (f: WizardForm) => void;
}
const C = createContext<Context | null>(null);
export function WizardProvider({ children }: {
    children: ReactNode;
}) { const [form, setForm] = useState(emptyForm); const ref = useRef(form), saved = useRef(form); function update(fn: (f: WizardForm) => WizardForm) { ref.current = fn(ref.current); setForm(ref.current); } function load(f: WizardForm) { saved.current = f; update(() => f); } return <C.Provider value={{ form, current: () => ref.current, update, baseline: () => saved.current, commit: fn => { saved.current = fn(saved.current); }, load }}>{children}</C.Provider>; }
export function useWizard() { const c = useContext(C); if (!c)
    throw new Error("WizardProvider required"); return c; }
