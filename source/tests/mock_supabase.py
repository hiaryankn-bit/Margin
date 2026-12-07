# Minimal stand-in for the Supabase endpoints Margin uses (auth + progress + backups), with row-level checks.
import json,uuid,threading,sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse,parse_qs
USERS={};TOK={};REF={};PROG={};BACK=[];DOWN={'v':False};LOCK=threading.Lock()
def tok(uid):
    a='at_'+uuid.uuid4().hex;r='rt_'+uuid.uuid4().hex;TOK[a]=uid;REF[r]=uid
    return {'access_token':a,'refresh_token':r,'expires_in':3600,'user':{'id':uid,'email':USERS[uid]['email']}}
class H(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Headers','*');self.send_header('Access-Control-Allow-Methods','GET,POST,PATCH,OPTIONS')
    def out(self,code,obj):
        b=json.dumps(obj).encode();self.send_response(code);self.cors();self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_OPTIONS(self):self.send_response(204);self.cors();self.end_headers()
    def body(self):
        n=int(self.headers.get('Content-Length') or 0);return json.loads(self.rfile.read(n) or b'null')
    def uid(self):
        a=(self.headers.get('Authorization') or '').replace('Bearer ','');return TOK.get(a)
    def route(self,m):
        u=urlparse(self.path);q={k:v[0] for k,v in parse_qs(u.query).items()};p=u.path
        if p=='/__ctl':
            if q.get('down'):DOWN['v']=q['down']=='1'
            if q.get('expire'):TOK.clear()
            return self.out(200,{'progress':PROG,'backups':len(BACK)})
        if DOWN['v']:self.close_connection=True;return self.out(503,{'message':'down'})
        if p=='/auth/v1/signup' and m=='POST':
            b=self.body()
            if any(x['email']==b['email'] for x in USERS.values()):return self.out(422,{'msg':'User already registered'})
            uid=str(uuid.uuid4());USERS[uid]={'email':b['email'],'pw':b['password']};return self.out(200,tok(uid))
        if p=='/auth/v1/token' and m=='POST':
            b=self.body()
            if q.get('grant_type')=='password':
                for uid,x in USERS.items():
                    if x['email']==b['email'] and x['pw']==b['password']:return self.out(200,tok(uid))
                return self.out(400,{'error_description':'Invalid login credentials'})
            uid=REF.pop(b.get('refresh_token'),None)
            return self.out(200,tok(uid)) if uid else self.out(400,{'error_description':'Invalid Refresh Token'})
        if p=='/auth/v1/logout':return self.out(204,{})
        uid=self.uid()
        if not uid:return self.out(401,{'message':'JWT expired'})
        tgt=(q.get('user_id') or 'eq.'+uid)[3:]
        if tgt!=uid:return self.out(200,[])  # RLS: other users' rows are invisible
        with LOCK:
            if p=='/rest/v1/progress':
                if m=='GET':return self.out(200,[PROG[uid]] if uid in PROG else [])
                if m=='POST':
                    b=self.body()
                    if b['user_id']!=uid:return self.out(403,{'message':'RLS'})
                    if uid in PROG:return self.out(409,{'message':'duplicate key'})
                    PROG[uid]={'doc':b['doc'],'rev':b['rev'],'device':b.get('device'),'updated_at':b.get('updated_at')};return self.out(201,[PROG[uid]])
                if m=='PATCH':
                    b=self.body();row=PROG.get(uid)
                    if not row or ('rev' in q and str(row['rev'])!=q['rev'][3:]):return self.out(200,[])
                    row.update({k:b[k] for k in b});return self.out(200,[row])
            if p=='/rest/v1/backups':
                if m=='POST':b=self.body();BACK.append({'id':len(BACK)+1,'user_id':uid,'doc':b['doc'],'device':b.get('device'),'created_at':'2026-12-06T23:00:00Z'});return self.out(201,None)
                if m=='GET':
                    rows=[r for r in BACK if r['user_id']==uid]
                    if q.get('id'):rows=[r for r in rows if str(r['id'])==q['id'][3:]];return self.out(200,[{'doc':r['doc']} for r in rows])
                    return self.out(200,[{'id':r['id'],'created_at':r['created_at'],'device':r['device'],'xp':r['doc'].get('xp')} for r in rows][::-1])
        self.out(404,{'message':'nope '+p})
    def do_GET(self):self.route('GET')
    def do_POST(self):self.route('POST')
    def do_PATCH(self):self.route('PATCH')
if __name__=='__main__':ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),H).serve_forever()
