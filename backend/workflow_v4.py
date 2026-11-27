"""V4 connected operations and the student's real batch workspace.
Existing role dependencies remain the authority; no portal may impersonate another.
"""
import json
from datetime import datetime
from fastapi import Depends,HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import organization_portal as admin
import trainer_portal as trainer
import management_portal as management
from access_v3 import progress_for
from organization_access import eligible_for_session

def operations(db,org_id):
    batches=db.query(models.OrganizationBatch).filter_by(organization_id=org_id).all()
    membership=db.query(models.OrganizationMembership).filter_by(organization_id=org_id,enabled=True).all()
    students={m.user_id for m in membership if m.role=='student'}
    enrolled={e.student_id for e in db.query(models.OrganizationBatchEnrollment).filter_by(organization_id=org_id,status='enrolled')}
    sessions=db.query(models.OrganizationSession).filter_by(organization_id=org_id).all()
    assessment_ids=[a.id for a in db.query(models.TrainerAssessment).filter_by(organization_id=org_id)]
    submissions=db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_(assessment_ids)).all()
    native=[w.id for w in db.query(models.WorkItem).filter_by(organization_id=org_id) if not w.id.startswith('legacy-')]
    native_aids=[a.id for a in db.query(models.WorkAssignment).filter(models.WorkAssignment.work_id.in_(native))]
    native_attempts=db.query(models.WorkAttempt).filter(models.WorkAttempt.assignment_id.in_(native_aids)).all()
    native_reviews=db.query(models.WorkReview).filter(models.WorkReview.attempt_id.in_([a.id for a in native_attempts])).all()
    native_published={r.attempt_id for r in native_reviews if r.publication=='published'}
    return {'asOf':admin.iso(datetime.utcnow()),'version':__import__('runtime_config').VERSION,'metrics':{'admins':sum(m.role=='admin' for m in membership),'trainers':sum(m.role=='trainer' for m in membership),'students':len(students),'studentsWithoutBatch':len(students-enrolled),'batches':len(batches),'batchesWithoutTrainer':sum(b.lead_trainer_id is None and b.status not in ('completed','canceled') for b in batches),'sessionsScheduled':sum(s.status=='scheduled' for s in sessions),'sessionsDelivered':sum(s.status=='completed' for s in sessions),'assessments':len(assessment_ids)+len(native),'submissions':len(submissions)+len(native_attempts),'reviewsPending':sum(s.status!='published' for s in submissions)+sum(a.id not in native_published for a in native_attempts),'resultsPublished':sum(s.status=='published' for s in submissions)+len(native_published)},'batchDelivery':[{'id':b.id,'name':b.name,'trainer':admin.teacher_name(db,b.lead_trainer_id),'status':b.status,'enrollments':sum(e.status=='enrolled' for e in trainer.roster(db,b)),'courseCount':len(trainer.batch_courses(b))} for b in batches]}

@admin.router.get('/workflow')
def admin_workflow(scope=Depends(admin.require('reports.read')),db:Session=Depends(get_db)):
    data=operations(db,scope['org_id']);data['attention']=[]
    if data['metrics']['studentsWithoutBatch']:data['attention'].append({'title':'Students need a batch assignment','count':data['metrics']['studentsWithoutBatch'],'link':'/admin/batches'})
    if data['metrics']['batchesWithoutTrainer']:data['attention'].append({'title':'Batches need a trainer','count':data['metrics']['batchesWithoutTrainer'],'link':'/admin/batches'})
    return data

@management.router.get('/organizations/{org_id}/workflow')
def management_workflow(org_id:str,user=Depends(management.require('customers.read')),db:Session=Depends(get_db)):
    management.get_org(db,org_id)
    # Operational counts only; no learner evidence, private plans or grades.
    return operations(db,org_id)

@trainer.student_router.get('/workspace')
def student_workspace(user=Depends(trainer.student_identity),db:Session=Depends(get_db)):
    active=[];history=[];sessions=[];courses={};now=datetime.utcnow()
    for enrollment in db.query(models.OrganizationBatchEnrollment).filter_by(student_id=user.id):
        if enrollment.organization_id not in user.learning_organization_ids:continue
        b=db.get(models.OrganizationBatch,enrollment.batch_id)
        if not b:continue
        org=db.get(models.Organization,b.organization_id);course_list=trainer.batch_courses(b)
        value={**trainer.batch_view(db,b),'organizationId':org.id,'organizationName':org.name,'enrollmentStatus':enrollment.status,'trainerId':__import__('batch_authority').lead_id(db,b),'trainerName':admin.teacher_name(db,__import__('batch_authority').lead_id(db,b)),'progress':trainer.completion(b,user.id,db)}
        (active if enrollment.status=='enrolled' else history).append(value)
        if enrollment.status=='enrolled':
            for course in course_list:
                if course['id'] not in courses:
                    c_modules = course.get('modules') or (trainer.snapshot(b).get('modules', []) if course.get('id') == b.course_id else [])
                    courses[course['id']]={**course,'modules':c_modules,'batches':[]}
                courses[course['id']]['batches'].append({'id':b.id,'name':b.name})
        for row in db.query(models.OrganizationSession).filter_by(batch_id=b.id).filter(models.OrganizationSession.ends_at>=enrollment.created_at).order_by(models.OrganizationSession.starts_at):
            if not eligible_for_session(db,enrollment,row):continue
            record=db.query(models.OrganizationAttendance).filter_by(session_id=row.id,student_id=user.id).first()
            sessions.append({**admin.session_view(db,row),'batchName':b.name,'timezone':b.timezone,'attendance':record.status if record else 'not_recorded','enrollmentStatus':enrollment.status})
    from auth import oauth2_scheme
    # Work/feedback uses the same student dependency and already established scope.
    work=trainer.learning_work(user=user,db=db,token=None)
    assessments=[{**a,'batchName':group['batch']['name'],'timezone':group['batch']['timezone'],'attempts':[s for s in group['submissions'] if s['assessmentId']==a['id']]} for group in work for a in group['assessments']]
    posts=[]
    for b in active:
        for record in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b['id'],kind='blog'):
            value=trainer.record_view(record)
            if value.get('status')=='published':posts.append({**value,'batchName':b['name']})
    from work_v6 import workspace as shared_workspace
    shared=shared_workspace(s={'user':user,'role':'student','org_ids':user.learning_organization_ids},db=db)
    learning_metrics = {**shared['metrics'],
        'legacyPublishedResults': sum(a.get('status') == 'published' for activity in assessments for a in activity['attempts']),
        'attendedClasses': sum(r['status'] == 'completed' and r['attendance'] in ('present', 'late') for r in sessions),
        'excusedClasses': sum(r['status'] == 'completed' and r['attendance'] == 'excused' for r in sessions)}
    return {'learningMetrics':learning_metrics,'workV6':{'metrics':shared['metrics'],'assignments':shared['assignments'],'notifications':shared['notifications']},'posts':posts,'version':__import__('runtime_config').VERSION,'asOf':admin.iso(now),'batches':active,'history':history,'courses':list(courses.values()),'sessions':sessions,'assessments':assessments,'announcements':[{**a,'batchName':group['batch']['name']} for group in work for a in group['announcements']],'study':{k:v for k,v in progress_for(db,user.id).items() if k in ('studyMinutes','studyHistory','streak','longestStreak','completedLessons')},'organizations':[{'id':org.id,'name':org.name,'timezone':org.timezone} for org in db.query(models.Organization).filter(models.Organization.id.in_(user.learning_organization_ids))]}

@trainer.router.post('/invitations')
def trainer_invite(req:admin.InvitationInput,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    if req.role!='student':raise HTTPException(403,'Trainers may invite only students.')
    if req.trainer_id and req.trainer_id!=s['user'].id:raise HTTPException(403,'Use your own trainer assignment.')
    req.trainer_id=s['user'].id
    result=admin.issue(db,{**s,'role':'trainer'},req);db.commit();return result

@trainer.router.get('/invitations')
def trainer_invitations(s=Depends(trainer.scope),db:Session=Depends(get_db)):
    rows=db.query(models.ReferralInvite).join(models.InvitationOrganization,models.InvitationOrganization.invite_id==models.ReferralInvite.id).filter(models.InvitationOrganization.organization_id==s['org_id'],models.ReferralInvite.issuer_id==s['user'].id).order_by(models.ReferralInvite.created_at.desc())
    from access_v3 import invite_view
    return [{**invite_view(row),'batchId':db.get(models.InvitationBatch,row.id).batch_id if db.get(models.InvitationBatch,row.id) else None} for row in rows]

@trainer.router.post('/invitations/{invite_id}/revoke')
def trainer_revoke(invite_id:str,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    row=db.get(models.ReferralInvite,invite_id)
    if not row or row.issuer_id!=s['user'].id:raise HTTPException(404,'Your invitation was not found.')
    return admin.revoke(invite_id,scope=s,db=db)

from pydantic import BaseModel,Field,ConfigDict
from auth import get_current_user
from access_v3 import router as access_router
class ProfileInput(BaseModel):
    model_config=ConfigDict(extra='forbid')
    name:str=Field(min_length=1,max_length=200)
    bio:str=Field(default='',max_length=3000)
    skills:list[str]=Field(default_factory=list,max_length=30)
@access_router.patch('/api/auth/profile')
def update_profile(req:ProfileInput,user=Depends(get_current_user),db:Session=Depends(get_db)):
    if not req.name.strip() or any(not s.strip() or len(s)>100 or ',' in s for s in req.skills):raise HTTPException(400,'Enter a name and short, distinct skills.')
    user.name=req.name.strip();user.bio=req.bio.strip();user.skills=','.join(dict.fromkeys(s.strip() for s in req.skills));db.commit()
    return {'name':user.name,'bio':user.bio,'skills':user.skills.split(',') if user.skills else []}
