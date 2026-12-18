import {useEffect,useState} from 'react'
import {kohidexTestDb} from '../lib/kohidexTestClient'
export function useKohidexTestAuth(){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(Boolean(kohidexTestDb))
 useEffect(()=>{if(!kohidexTestDb)return;let live=true,changed=false;
 const {data:{subscription}}=kohidexTestDb.auth.onAuthStateChange((event,session)=>{if(!live)return;changed=true;setUser(session?.user||null);setLoading(false)});
 kohidexTestDb.auth.getSession().then(({data})=>{if(live&&!changed){setUser(data.session?.user||null);setLoading(false)}}).catch(()=>{if(live&&!changed)setLoading(false)});
 return()=>{live=false;subscription.unsubscribe()}},[]);
 return {user,loading};
}
export default function KohidexTestAuth({user,loading,disabled}){
 const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 async function submit(e){e.preventDefault();if(busy||disabled||!kohidexTestDb)return;setBusy(true);setError('');setMessage('');
 try{const credentials={email:email.trim(),password};const result=mode==='signup'?await kohidexTestDb.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+'/herbarium/auth-confirm.html'}}):await kohidexTestDb.auth.signInWithPassword(credentials);
 if(result.error)throw result.error;setPassword('');if(mode==='signup'&&!result.data.session){setMessage('Confirme ton adresse via le mail Supabase, puis reviens te connecter.');setMode('login');}
 }catch(e){setError(e.message||'Connexion impossible.')}finally{setBusy(false)}}
 async function logout(){setBusy(true);setError('');try{const {error}=await kohidexTestDb.auth.signOut({scope:'local'});if(error)throw error;setPassword('')}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(loading)return <p>Vérification de la session de test…</p>
 if(user)return <div className="kd-test-auth"><div><strong>Compte Kohidex-dev</strong><p>{user.email}</p></div><button className="kd-secondary" disabled={busy||disabled} onClick={logout}>Se déconnecter du test</button>{error&&<p role="alert" className="kd-error">{error}</p>}</div>
 return <div className="kd-test-auth"><div><h3>{mode==='signup'?'Créer un compte de test':'Connexion au compte de test'}</h3><p>Compte distinct de Kissa Sōko. Utilise un mot de passe réservé au test.</p></div><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Mot de passe<input type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="kd-button" disabled={busy||disabled}>{mode==='signup'?'Créer le compte de test':'Se connecter'}</button><button type="button" className="kd-secondary" disabled={busy} onClick={()=>{setMode(m=>m==='signup'?'login':'signup');setPassword('');setMessage('');setError('')}}>{mode==='signup'?'Déjà un compte de test ?':'Créer un compte de test'}</button></form>{message&&<p role="status">{message}</p>}{error&&<p role="alert" className="kd-error">{error}</p>}</div>
}
