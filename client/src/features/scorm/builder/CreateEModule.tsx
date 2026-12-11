import {isAuthor} from "../catalogue/eModulePermissions";
import EModuleWizard from "./wizard/EModuleWizard";export default function CreateEModule(){return isAuthor(localStorage.getItem("role")??localStorage.getItem("role_id"))?<EModuleWizard/>:<p role="alert">Author access required.</p>;}
