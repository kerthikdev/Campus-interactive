"""Create the user-approved cohort through the existing organization API."""
import os,sys,json,sqlite3,urllib.request
from pathlib import Path
from datetime import datetime
root=Path.cwd();os.environ['DATABASE_URL']='sqlite:///'+str(root/'appsail/learnhub.db');sys.path.insert(0,str(root/'backend'))
from database import SessionLocal
import models as M,auth
with SessionLocal() as db:
 org=db.query(M.Organization).filter_by(name='LiveWire').one()
 trainer=db.query(M.User).join(M.OrganizationMembership,M.OrganizationMembership.user_id==M.User.id).filter(M.User.name=='kerthik',M.User.role=='trainer',M.User.is_active==True,M.OrganizationMembership.organization_id==org.id,M.OrganizationMembership.enabled==True,M.OrganizationMembership.role=='trainer').one()
 membership=db.query(M.OrganizationMembership).filter_by(organization_id=org.id,role='admin',enabled=True,is_primary=True).one();admin=db.get(M.User,membership.user_id)
 org_id,trainer_id=org.id,trainer.id
 headers={'Authorization':'Bearer '+auth.create_access_token({'sub':admin.id}),'X-Organization-ID':org_id,'Content-Type':'application/json'}
 existing=db.query(M.OrganizationBatch).filter_by(organization_id=org_id,code='DEVOPS-NOV26').first();existing_id=existing.id if existing else None
 before={name:db.connection().exec_driver_sql('SELECT count(*) FROM "'+name+'"').scalar() for name in ['users','organization_memberships','organization_batches','organization_batch_enrollments','batch_trainer_assignments']}
private=root/'appsail/runtime_private';private.mkdir(exist_ok=True)
backup=private/('pre-november-batch-'+datetime.now().strftime('%Y%m%d-%H%M%S')+'.sqlite3')
with sqlite3.connect(root/'appsail/learnhub.db') as source,sqlite3.connect(backup) as target:source.backup(target)
os.chmod(backup,0o600)
payload={'name':'DevOps – November 2026','code':'DEVOPS-NOV26','course_ids':['c'+str(i) for i in range(1,21)],'lead_trainer_id':trainer_id,'starts_at':'2026-11-17T00:00:00+05:30','ends_at':'2027-01-31T23:59:59+05:30','timezone':'Asia/Kolkata','capacity':30,'mode':'live_online','initial_status':'enrollment_open','issue_join_code':True}
if existing_id:
 with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8000/api/admin/batches/'+existing_id,headers=headers)) as response:batch=json.load(response)
 assert batch['name']==payload['name'] and batch['leadTrainerId']==trainer_id,'Existing reference needs review; nothing overwritten.'
else:
 req=urllib.request.Request('http://127.0.0.1:8000/api/admin/batches',data=json.dumps(payload).encode(),headers=headers,method='POST')
 with urllib.request.urlopen(req) as response:batch=json.load(response)
with SessionLocal() as db:
 trainer_headers={'Authorization':'Bearer '+auth.create_access_token({'sub':trainer_id}),'X-Organization-ID':org_id}
 with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8000/api/trainer/batches/'+batch['id'],headers=trainer_headers)) as response:teaching=json.load(response)
 assert teaching['leadTrainerId']==trainer_id
 assert len(teaching['courses'])==20
 assert 'session.schedule' in teaching['permissions'] and 'work.create' in teaching['permissions']
 code=db.query(M.BatchJoinCode).filter_by(batch_id=batch['id']).first();assert code and code.requires_approval is False
 assert db.get(M.BatchJoinCodeSecret,code.id) is not None
 after={name:db.connection().exec_driver_sql('SELECT count(*) FROM "'+name+'"').scalar() for name in before}
 for name in ['users','organization_memberships','organization_batch_enrollments']:assert after[name]==before[name],name
 result={'id':batch['id'],'name':batch['name'],'reference':batch['code'],'trainer':'kerthik','organization':'LiveWire','startDate':'17 November 2026','endDate':'31 January 2027','timezone':'Asia/Kolkata','tracks':len(teaching['courses']),'modules':len(teaching['curriculum']['modules']),'lessons':sum(len(module['lessons']) for module in teaching['curriculum']['modules']),'capacity':batch['capacity'],'status':batch['status'],'joinCodeSaved':True,'studentAdmission':'Immediate with valid code','trainerAccessVerified':True,'liveRecordsBefore':before,'liveRecordsAfter':after,'backup':str(backup),'createdNew':not bool(existing_id)}
 Path('tmp/november-batch-result.json').write_text(json.dumps(result,indent=2))
 print(json.dumps({key:value for key,value in result.items() if key not in ('backup','liveRecordsBefore','liveRecordsAfter')}))
