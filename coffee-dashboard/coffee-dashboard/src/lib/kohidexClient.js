import {communityDb} from './communityClient'
// Use the historical Kissa Sōko project and its existing session only.
export const kohidexDb=String(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/$/,'')==='https://inansuogvcoivotaopga.supabase.co'?communityDb:null
export async function kohidexRpc(name,args){if(!kohidexDb)throw Error('Configuration Kohidex indisponible');const {data,error}=await kohidexDb.rpc(name,args);if(error)throw error;return data}
