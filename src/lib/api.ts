// Same-origin API calls use the configured reverse proxy in development and production.
export const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
export async function readAuthResponse(response: Response) {
  let data;
  try { data = await response.json(); }
  catch { throw new Error('The sign-in service is unavailable. Please try again shortly.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('The sign-in service returned an invalid response. Please try again shortly.');
  }
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : response.status >= 500
      ? 'The sign-in service is unavailable. Please try again shortly.' : 'Authentication failed.');
  }
  return data;
}
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const target = new URL(path, API_BASE || window.location.origin);
  const trustedOrigin = new URL(API_BASE || window.location.origin).origin;
  const headers = new Headers(options.headers);
  const token = localStorage.getItem('learnhub_token');
  if (token && target.origin === trustedOrigin) headers.set('Authorization', `Bearer ${token}`);
  // Never replay writes after a network failure: the first request may have committed.
  return fetch(target.href, {...options, headers});
}

export function apiSocketUrl(path:string,params:Record<string,string|number>={}){const url=new URL(path,API_BASE||window.location.origin);url.protocol=url.protocol==='https:'?'wss:':'ws:';for(const [key,value] of Object.entries(params))url.searchParams.set(key,String(value));return url.href;}

// Shared by feature APIs so proxy outages never surface JSON parser exceptions.
export async function readApiResponse(response:Response):Promise<any>{
  if(response.status===204)return null;
  let data:any;
  try{data=await response.json();}
  catch{throw Object.assign(new Error(response.ok?'The service returned an invalid response. Please try again.':'The service is unavailable. Please try again shortly.'),{status:response.status});}
  if(!response.ok){
    const detail=data?.detail;
    const message=typeof detail==='string'?detail:Array.isArray(detail)?detail.map(item=>{
      const path=Array.isArray(item?.loc)?item.loc.slice(1).join('.'):'';
      return [path,typeof item?.msg==='string'?item.msg:'Invalid value'].filter(Boolean).join(': ');
    }).join('; '):response.status>=500?'The service is unavailable. Please try again shortly.':'Could not complete this action.';
    throw Object.assign(new Error(message),{status:response.status});
  }
  return data;
}
