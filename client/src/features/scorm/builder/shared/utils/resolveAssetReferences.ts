import {assetApi} from "../api/assetApi";
export async function resolveAssetReference(id:string,signal?:AbortSignal){const result=await assetApi.getAssetById(id,signal);return result.view_url;}
