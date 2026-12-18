import {createClient} from '@supabase/supabase-js'
// Public publishable key, not a secret. Dedicated test project only.
// Production community authentication is not read or modified here.
export const isKohidexPreview=()=>typeof location!=='undefined'&&['deploy-preview-13--kissasoko.netlify.app','localhost','127.0.0.1'].includes(location.hostname)
const url="https://lujbassbrycphfhqxmti.supabase.co",key="sb_publishable_ogs6aUgh8SZeZSTANf_0tA_gDzIWNBP"
export const kohidexTestDb=isKohidexPreview()?createClient(url,key,{auth:{storageKey:'ks-kohidex-dev-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce'}}):null
export async function kohidexRpc(name,args){if(!kohidexTestDb)throw Error('Environnement de test indisponible');const {data,error}=await kohidexTestDb.rpc(name,args);if(error)throw error;return data}
