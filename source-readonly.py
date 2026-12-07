import urllib.request,urllib.error,hashlib,json,pathlib,datetime,re
from html.parser import HTMLParser
sources=[('gmail-forwarding','https://support.google.com/mail/answer/10957?hl=en'),('google-recovery','https://support.google.com/accounts/answer/6294825?hl=en'),('models-requirements','https://stripcash.com/documentation/api/?tab=models_api_for_aggregators'),('model-privacy','https://help.stripcash.com/hc/en-us/articles/30295774375196-How-do-I-get-complete-model-data-server-side'),('player-requirements','https://stripcash.com/documentation/player-guide?tab=player_guide%7Cplayer_guide_for_aggregators'),('provider-news','https://t.me/s/stripcashnews'),('rollback-docs','https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/')]
class Text(HTMLParser):
 def __init__(self):super().__init__();self.skip=0;self.parts=[]
 def handle_starttag(self,t,a):
  if t in ['script','style','noscript']:self.skip+=1
  if t in ['p','h1','h2','h3','li','section','article','tr']:self.parts.append('\n')
 def handle_endtag(self,t):
  if t in ['script','style','noscript']:self.skip=max(0,self.skip-1)
 def handle_data(self,s):
  if not self.skip:self.parts.append(s)
results=[];out=pathlib.Path('artifacts/blog-recovery');out.mkdir(parents=True,exist_ok=True)
for name,url in sources:
 r={'name':name,'url':url,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':'UNVERIFIED'}
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'StripUnion-readonly-editorial-source-check/1.0'}),timeout=25) as response:
   b=response.read(2000001);r.update(httpStatus=response.status,finalUrl=response.url)
  if len(b)>2000000:raise ValueError('bounded response exceeded')
  p=Text();p.feed(b.decode('utf8',errors='replace'));text='\n'.join(re.sub(r'\s+',' ',line).strip() for line in ''.join(p.parts).splitlines() if line.strip())
  r.update(status='READABLE_PUBLIC_SOURCE',sha256=hashlib.sha256(b).hexdigest(),textLength=len(text),excerpt=text[:18000] if name in ['gmail-forwarding','google-recovery'] else text[:12000])
 except urllib.error.HTTPError as e:r.update(status='PROVIDER_HTTP_REFUSAL',httpStatus=e.code)
 except Exception as e:r.update(status='FETCH_LIMITATION',errorClass=type(e).__name__)
 results.append(r);print(json.dumps({k:v for k,v in r.items() if k!='excerpt'}))
(out/'official-source-evidence.json').write_text(json.dumps(results,indent=2))
