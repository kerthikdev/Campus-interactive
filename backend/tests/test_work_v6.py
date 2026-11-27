import unittest,uuid,json,os,tempfile
from datetime import datetime,timedelta
import test_organization_portal as base
from test_management_portal import SessionLocal,models
class WorkV6Tests(unittest.TestCase):
    def test_trainer_student_profile_connects_current_work_and_enforces_batch_scope(self):
        w=self.publish();a=self.assigned(w)
        path='/api/trainer/batches/'+self.batch['id']+'/students/'+self.student['user_id']
        def profile(headers=None):return self.client.get(path,headers=headers or self.th)
        before=profile();self.assertEqual(before.status_code,200,before.text)
        row=next(r for r in before.json()['work'] if r['id']==a['id'])
        self.assertEqual(row['state'],'not_started');self.assertEqual(row['attemptsUsed'],0)
        attempt=self.submit(a)
        after=profile().json();row=next(r for r in after['work'] if r['id']==a['id'])
        self.assertEqual(row['state'],'submitted');self.assertEqual(row['attemptsUsed'],1)
        self.api('/attempts/'+attempt['id']+'/review',{'outcome':'passed','publication':'published','scores':[90],'conditions':[True],'feedback':'Verified account evidence.','privateNotes':'Private notes remain in review only.','reason':'Publish the verified evaluation'})
        final=profile().json();self.assertEqual(next(r for r in final['work'] if r['id']==a['id'])['state'],'completed')
        self.assertNotIn('Private notes remain in review only.',json.dumps(final))
        self.assertEqual(profile(self.sh).status_code,403)
        other=self.f.invite_join('trainer')
        self.assertEqual(profile({'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.org['id']}).status_code,404)

    @classmethod
    def setUpClass(cls):
        base.OrganizationAdminTests.setUpClass();cls.artifacts=tempfile.TemporaryDirectory();os.environ['WORK_ARTIFACT_DIR']=cls.artifacts.name
    @classmethod
    def tearDownClass(cls):
        cls.artifacts.cleanup();os.environ.pop('WORK_ARTIFACT_DIR',None)
    def setUp(self):
        self.f=base.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
        self.trainer=self.f.invite_join('trainer');self.student=self.f.invite_join('student',self.trainer['user_id']);self.batch=self.f.cohort(self.trainer['user_id'],status='in_progress');self.f.enroll(self.batch,self.student)
        self.th={'Authorization':'Bearer '+self.trainer['access_token'],'X-Organization-ID':self.f.org['id']};self.sh={'Authorization':'Bearer '+self.student['access_token']}
    def api(self,path,body=None,student=False,method=None,expected=200,headers=None):
        r=self.client.request(method or ('POST' if body is not None else 'GET'),'/api/work-v6'+path,headers=headers or (self.sh if student else self.th),json=body)
        self.assertEqual(r.status_code,expected,r.text);return r.json() if r.headers.get('content-type','').startswith('application/json') else r
    def spec(self,**extra):
        now=datetime.utcnow()
        return {'type':'assignment','title':'Inspect Linux accounts','objectives':'Explain UID and GID evidence','instructions':'Run id and getent and explain the observed membership.','deliverables':['Command evidence'],'acceptance':['Correct identity explanation'],'batchIds':[self.batch['id']],'opensAt':(now-timedelta(hours=1)).isoformat()+'Z','dueAt':(now+timedelta(days=7)).isoformat()+'Z','cutoffAt':(now+timedelta(days=9)).isoformat()+'Z','rubric':[{'name':'Evidence','maxPoints':100,'mandatory':True}],'attemptLimit':2,**extra}
    def publish(self,**extra):
        draft=self.api('/items',{'spec':self.spec(**extra)})
        return self.api('/items/'+draft['id']+'/publish',{'revision':draft['revision'],'reason':'Release verified practical learning work'})
    def assigned(self,work):return next(a for a in self.api('/workspace',student=True)['assignments'] if a['workId']==work['id'])
    def evidence(self,**extra):return {'text':'Verified UID and group membership with id and getent.','declared':True,**extra}
    def submit(self,a,**extra):return self.api('/assignments/'+a['id']+'/submit',{'version':a['version'],'requestKey':str(uuid.uuid4()),'evidence':self.evidence(),**extra},student=True)
    def test_first_acceptance_preserves_attempts_and_requested_revision(self):
        work=self.publish(revisionPolicy='requested_only',attemptLimit=1);a=self.assigned(work)
        draft=self.api('/assignments/'+a['id']+'/draft',{'evidence':{'text':'A partially written answer.'}},True,method='PUT');self.assertEqual(draft['revision'],1)
        first=self.submit(a);self.assertEqual(first['number'],1);self.assertEqual(first['status'],'received')
        self.assertEqual(self.api('/assignments/'+a['id'],student=True)['state'],'submitted')
        reviewed=self.api('/attempts/'+first['id']+'/review',{'outcome':'changes_requested','publication':'published','scores':[40],'conditions':[False],'feedback':'Explain the supplementary group evidence.','privateNotes':'PRIVATE reviewer note','allowRevision':True,'revisionDueAt':(datetime.utcnow()+timedelta(days=10)).isoformat()+'Z','reason':'Request a targeted new evidence attempt'})
        visible=self.api('/assignments/'+a['id'],student=True);self.assertNotIn('PRIVATE reviewer note',json.dumps(visible));self.assertEqual(visible['state'],'changes_requested');self.assertTrue(visible['canSubmit'])
        second=self.submit(a,evidence=self.evidence(text='Revised answer with complete UID and supplementary group evidence.'));self.assertEqual(second['number'],2)
        self.api('/attempts/'+second['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Complete reproducible identity evidence.','reason':'Approve the revised evidence'})
        result=self.api('/assignments/'+a['id'],student=True);self.assertEqual(result['state'],'completed');self.assertEqual(len(result['attempts']),2);self.assertEqual(result['attempts'][0]['evidence']['text'],first['evidence']['text']);self.assertEqual(result['attempts'][0]['review']['outcome'],'changes_requested');self.assertFalse(result['canSubmit'])
    def test_submission_retry_is_idempotent_and_draft_has_conflict_control(self):
        w=self.publish();a=self.assigned(w);body={'version':a['version'],'requestKey':'stable-receipt-key','evidence':self.evidence()}
        x=self.api('/assignments/'+a['id']+'/draft',{'evidence':{'text':'First draft'}},True,method='PUT')
        self.api('/assignments/'+a['id']+'/draft',{'revision':x['revision'],'evidence':{'text':'Newer draft'}},True,method='PUT')
        self.api('/assignments/'+a['id']+'/draft',{'revision':x['revision'],'evidence':{'text':'Stale draft'}},True,method='PUT',expected=409)
        one=self.api('/assignments/'+a['id']+'/submit',body,True);two=self.api('/assignments/'+a['id']+'/submit',body,True);self.assertEqual(one['id'],two['id']);self.assertEqual(len(self.api('/assignments/'+a['id'],student=True)['attempts']),1)
        self.api('/assignments/'+a['id']+'/submit',{**body,'evidence':self.evidence(text='Different content using same receipt key')},True,expected=409)
    def test_published_requirements_version_and_extension_preserve_receipt_deadline(self):
        w=self.publish();a=self.assigned(w);first=self.submit(a)
        detail=self.api('/items/'+w['id']);spec=detail['draft'];spec['instructions']='Updated requirements with a visible version and notification.'
        saved=self.api('/items/'+w['id']+'/draft',{'revision':detail['revision'],'spec':spec},method='PUT');published=self.api('/items/'+w['id']+'/publish',{'revision':saved['revision'],'reason':'Clarify the evidence and acceptance policy'})
        self.assertEqual(published['version'],2);current=self.api('/assignments/'+a['id'],student=True);self.assertEqual(current['attempts'][0]['version'],1);self.assertNotEqual(current['spec']['instructions'],current['attempts'][0]['requirements']['instructions'])
        extension=self.api('/assignments/'+a['id']+'/extension',{'revision':current['revision'],'dueAt':(datetime.utcnow()+timedelta(days=10)).isoformat()+'Z','cutoffAt':(datetime.utcnow()+timedelta(days=11)).isoformat()+'Z','reason':'Approve individual learning accommodation'})
        self.assertEqual(extension['attempts'][0]['effectiveDueAt'],first['effectiveDueAt']);self.assertTrue(any(n['kind']=='deadline_changed' for n in self.api('/workspace',student=True)['notifications']))
    def test_selected_students_and_private_discussions_enforce_scope(self):
        other=self.f.invite_join('student',self.trainer['user_id']);self.f.enroll(self.batch,other);oh={'Authorization':'Bearer '+other['access_token']}
        w=self.publish(audienceMode='students',studentIds=[self.student['user_id']]);a=self.assigned(w)
        self.assertEqual(self.api('/workspace',headers=oh)['assignments'],[]);self.api('/assignments/'+a['id'],headers=oh,expected=404)
        comment=self.api('/items/'+w['id']+'/comments',{'visibility':'private','assignmentId':a['id'],'body':'A private question for my trainer.'},True)
        self.api('/items/'+w['id']+'/comments',headers=oh,expected=404)
        self.api('/items/'+w['id']+'/comments',{'visibility':'staff','body':'PRIVATE staff moderation discussion'})
        self.assertNotIn('PRIVATE staff',json.dumps(self.api('/items/'+w['id']+'/comments',student=True)))
        self.api('/comments/'+comment['id']+'/resolve',{'revision':comment['revision'],'resolved':True})
    def test_project_milestones_and_team_snapshots(self):
        other=self.f.invite_join('student',self.trainer['user_id']);self.f.enroll(self.batch,other)
        team=self.api('/teams',{'batchId':self.batch['id'],'name':'Ops team','members':[{'userId':self.student['user_id'],'responsibility':'Implementation'},{'userId':other['user_id'],'responsibility':'Verification'}],'reason':'Create an authorized project team'})
        w=self.publish(type='project',audienceMode='teams',teamIds=[team['id']],milestones=[{'id':'proposal','title':'Proposal'},{'id':'build','title':'Build','dependsOn':['proposal']}]);a=self.assigned(w)
        self.assertFalse(a['canSubmit'])
        ev=self.evidence(contributions={self.student['user_id']:'Implemented the lab.',other['user_id']:'Verified the command evidence.'},reflection='We each explained the observed behavior and contributed to the implementation.',reflections={self.student['user_id']:'I implemented and understood the lab behavior.',other['user_id']:'I verified and explained the command evidence.'})
        first=self.submit(a,target='milestone:proposal',evidence=ev)
        self.api('/attempts/'+first['id']+'/review',{'outcome':'passed','publication':'published','scores':[90],'conditions':[True],'feedback':'Proposal approved for implementation.','reason':'Approve the first milestone'})
        second=self.submit(a,target='milestone:build',evidence=ev)
        self.api('/attempts/'+second['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Build verified against required evidence.','reason':'Approve the required build milestone'})
        final=self.submit(a,evidence=ev);self.assertEqual(set(final['participants']),{self.student['user_id'],other['user_id']})
        self.api('/teams/'+team['id'],{'batchId':self.batch['id'],'name':'Ops team updated','members':[{'userId':self.student['user_id'],'responsibility':'Finish documentation'}],'revision':team['revision'],'reason':'Preserve historical team participation while changing membership'},method='PUT')
        self.assertEqual(set(self.api('/assignments/'+a['id'],student=True)['attempts'][-1]['participants']),set(final['participants']))
    def test_files_and_credentials_are_checked_and_authorized(self):
        w=self.publish(requiredEvidence=['text','file']);a=self.assigned(w)
        response=self.client.post('/api/work-v6/artifacts',headers=self.sh,data={'workId':w['id'],'assignmentId':a['id']},files={'file':('evidence.txt',b'Command output from an isolated lab.','text/plain')});self.assertEqual(response.status_code,200,response.text);art=response.json()
        saved=self.submit(a,evidence=self.evidence(artifactIds=[art['id']]));self.assertEqual(saved['evidence']['artifactIds'],[art['id']])
        stranger=self.f.invite_join('student',self.trainer['user_id']);self.f.enroll(self.batch,stranger)
        denied=self.client.get('/api/work-v6/artifacts/'+art['id']+'/download',headers={'Authorization':'Bearer '+stranger['access_token']});self.assertEqual(denied.status_code,404)
        bad=self.client.post('/api/work-v6/artifacts',headers=self.sh,data={'workId':w['id'],'assignmentId':a['id']},files={'file':('secret.txt',b'-----BEGIN OPENSSH PRIVATE KEY-----','text/plain')});self.assertEqual(bad.status_code,400)
        self.api('/assignments/'+a['id']+'/submit',{'version':a['version'],'requestKey':'secret-check-key','evidence':self.evidence(text='-----BEGIN OPENSSH PRIVATE KEY-----')},True,expected=409)
    def test_scheduled_release_late_joiner_policy_and_notifications_deduplicate(self):
        w=self.publish(opensAt=(datetime.utcnow()+timedelta(hours=1)).isoformat()+'Z',dueAt=(datetime.utcnow()+timedelta(days=3)).isoformat()+'Z',lateJoinerPolicy='include');self.assertEqual(w['state'],'scheduled');self.assertEqual(self.api('/workspace',student=True)['assignments'],[])
        with SessionLocal() as db:
            row=db.get(models.WorkItem,w['id']);spec=json.loads(row.draft);spec['opensAt']=(datetime.utcnow()-timedelta(minutes=1)).isoformat()+'Z';row.draft=json.dumps(spec);db.commit()
        a=self.assigned(w);self.assertTrue(a['canSubmit'])
        self.api('/automation/run',{});one=self.api('/workspace',student=True)['notifications'];self.api('/automation/run',{});two=self.api('/workspace',student=True)['notifications'];self.assertEqual(len(one),len(two))
        new=self.f.invite_join('student',self.trainer['user_id']);self.f.enroll(self.batch,new)
        rows=self.api('/workspace',headers={'Authorization':'Bearer '+new['access_token']})['assignments'];self.assertEqual(len(rows),1);self.assertGreater(rows[0]['dueAt'],a['dueAt'])
    def test_ungraded_completion_and_review_concurrency(self):
        w=self.publish(type='task',graded=False,rubric=[],completionPolicy='self');a=self.assigned(w);self.submit(a);self.assertEqual(self.api('/assignments/'+a['id'],student=True)['state'],'completed')
        w=self.publish();a=self.assigned(w);r=self.submit(a);claim=self.api('/attempts/'+r['id']+'/claim',{})
        body={'revision':claim['revision'],'publication':'draft','outcome':'not_yet_passed','scores':[50],'conditions':[False],'feedback':'Explain the identity evidence in more detail.','privateNotes':'Hidden reviewer notes','reason':'Save private review progress'}
        self.api('/attempts/'+r['id']+'/review',body);self.api('/attempts/'+r['id']+'/review',body,expected=409)
        self.assertNotIn('Hidden reviewer notes',json.dumps(self.api('/assignments/'+a['id'],student=True)))

    def test_student_cannot_publish_close_edit_or_transfer_shared_work(self):
        w=self.publish();a=self.assigned(w)
        self.api('/items/'+w['id']+'/state',{'revision':w['revision'],'state':'archived','reason':'Student cannot close other recipients work'},True,expected=403)
        self.api('/items/'+w['id']+'/draft',{'revision':w['revision'],'spec':self.spec()},True,method='PUT',expected=403)
        self.api('/items/'+w['id']+'/takeover',{'revision':w['revision'],'reason':'Student cannot become an activity owner'},True,expected=403)
        self.api('/items/'+w['id']+'/publish',{'revision':w['revision'],'reason':'Student cannot publish activity changes'},True,expected=403)
        self.assertEqual(self.api('/assignments/'+a['id'],student=True)['publication'],'published')
    def test_legacy_import_keeps_original_evidence_and_does_not_duplicate_work(self):
        due=(datetime.utcnow()+timedelta(days=2)).isoformat()+'Z';start=(datetime.utcnow()-timedelta(hours=1)).isoformat()+'Z'
        old=self.client.post('/api/trainer/batches/'+self.batch['id']+'/assessments',headers=self.th,json={'title':'Original activity','kind':'written','objective':'Explain identity evidence','instructions':'Record id command output and explain UID.','opens_at':start,'due_at':due,'rubric':[{'name':'Evidence','max_score':100}],'status':'published','reason':'Preserve this existing published assessment'});self.assertEqual(old.status_code,200,old.text)
        one=self.api('/workspace');two=self.api('/workspace');self.assertEqual(len(one['items']),1);self.assertEqual(len(two['items']),1)
        a=self.api('/workspace',student=True)['assignments'][0];self.assertEqual(a['title'],'Original activity');self.assertTrue(a['workId'].startswith('legacy-assessment-'))
        with SessionLocal() as db:self.assertIsNotNone(db.get(models.TrainerAssessment,old.json()['id']))
    def test_batch_transfer_revokes_old_teacher_and_new_lead_claims_history(self):
        w=self.publish();a=self.assigned(w);r=self.submit(a);self.api('/attempts/'+r['id']+'/review',{'publication':'published','outcome':'passed','scores':[95],'conditions':[True],'feedback':'The learner met the required behavior.','privateNotes':'Original reviewer private note','reason':'Publish completed evidence evaluation'})
        new=self.f.invite_join('trainer');nh={'Authorization':'Bearer '+new['access_token'],'X-Organization-ID':self.f.org['id']};b=self.f.api('/batches/'+self.batch['id']).json()
        changed=self.f.api('/batches/'+b['id']+'/delivery','POST',{'revision':b['revision'],'status':b['status'],'lead_trainer_id':new['user_id'],'reason':'Transfer active batch teaching responsibility'});self.assertEqual(changed.status_code,200)
        self.api('/assignments/'+a['id'],expected=404)
        visible=self.api('/assignments/'+a['id'],headers=nh);self.assertNotIn('Original reviewer private note',json.dumps(visible));self.assertEqual(visible['state'],'completed')
        v=self.api('/items/'+w['id'],headers=nh);self.assertTrue(v['canTakeOver'])
        self.api('/items/'+w['id']+'/takeover',{'revision':v['revision'],'reason':'New batch lead takes ownership while retaining history'},headers=nh)
        claimed=self.api('/attempts/'+r['id']+'/claim',{'revision':visible['attempts'][0]['review']['revision'],'reason':'Explicitly transfer a published review to new lead'},headers=nh)
        self.assertNotIn('Original reviewer private note',json.dumps(claimed))
    def test_draft_privacy_and_preview_recipient_validation(self):
        draft=self.api('/items',{'spec':self.spec()});self.assertEqual(self.api('/workspace',student=True)['assignments'],[]);self.api('/items/'+draft['id'],student=True,expected=404)
        preview=self.api('/audience-preview',{'spec':self.spec()});self.assertEqual(preview['count'],1)
        invalid=self.spec(requiredEvidence=['lab_result']);d=self.api('/items',{'spec':invalid});self.api('/items/'+d['id']+'/publish',{'revision':d['revision'],'reason':'Reject an unconfigured executable grading provider'},expected=400)
    def test_mandatory_conditions_grade_privacy_and_publication_history(self):
        w=self.publish();a=self.assigned(w);r=self.submit(a)
        body={'outcome':'passed','publication':'published','scores':[100],'conditions':[False],'feedback':'The score alone cannot meet a mandatory gate.','reason':'Verify mandatory pass conditions'}
        self.api('/attempts/'+r['id']+'/review',body,expected=400)
        saved=self.api('/attempts/'+r['id']+'/review',{**body,'conditions':[True],'privateNotes':'Private review detail'})
        self.api('/attempts/'+r['id']+'/review',{**body,'conditions':[True],'publication':'draft','revision':saved['review']['revision']},expected=409)
        exported=self.api('/reports/export',student=True);self.assertNotIn('Private review detail',exported.text)
    def test_no_reminders_after_submission_or_withdrawal(self):
        w=self.publish(dueAt=(datetime.utcnow()+timedelta(days=1)).isoformat()+'Z');a=self.assigned(w);self.submit(a)
        before=len([n for n in self.api('/workspace',student=True)['notifications'] if n['kind']=='due_soon']);self.api('/automation/run',{});after=len([n for n in self.api('/workspace',student=True)['notifications'] if n['kind']=='due_soon']);self.assertEqual(before,after)
        self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':self.student['user_id'],'status':'withdrawn','reason':'Retain assignment and evidence history after withdrawal'})
        view=self.api('/assignments/'+a['id'],student=True);self.assertFalse(view['canSubmit']);self.assertEqual(len(view['attempts']),1)
    def test_team_individual_weight_and_private_individual_feedback(self):
        other=self.f.invite_join('student',self.trainer['user_id']);self.f.enroll(self.batch,other)
        team=self.api('/teams',{'batchId':self.batch['id'],'name':'Weighted team','members':[{'userId':self.student['user_id']},{'userId':other['user_id']}],'reason':'Create a weighted evaluation team'})
        w=self.publish(type='project',audienceMode='teams',teamIds=[team['id']],individualWeight=30)
        a=self.assigned(w);ids=[self.student['user_id'],other['user_id']]
        r=self.submit(a,evidence=self.evidence(contributions={u:'Implemented and verified a component.' for u in ids},reflections={u:'I can explain the component and its verification.' for u in ids}))
        self.api('/attempts/'+r['id']+'/review',{'publication':'published','outcome':'passed','scores':[90],'conditions':[True],'individualScores':{ids[0]:80,ids[1]:100},'individualFeedback':{ids[0]:'Personal feedback for the first participant.',ids[1]:'PRIVATE-to-second-participant'},'feedback':'The team implementation meets the criteria.','reason':'Publish weighted team and individual components'})
        data=self.api('/assignments/'+a['id'],student=True);evaluation=data['attempts'][0]['review']['evaluation']
        self.assertEqual(evaluation['individualPercentages'][ids[0]],87);self.assertNotIn(ids[1],evaluation['individualScores']);self.assertNotIn('PRIVATE-to-second-participant',json.dumps(data));self.assertEqual(data['state'],'completed')
    def test_automatic_task_policy_checks_structure_and_rejects_unsupported_execution(self):
        w=self.publish(type='task',graded=False,rubric=[],completionPolicy='automatic',requiredEvidence=['text','checklist']);a=self.assigned(w)
        self.api('/assignments/'+a['id']+'/submit',{'version':a['version'],'requestKey':'missing-checklist','evidence':self.evidence()},True,expected=400)
        r=self.submit(a,evidence=self.evidence(checklist=['Command evidence']));self.assertEqual(r['status'],'reviewed');self.assertEqual(r['checks']['codeExecution'],'not_run');self.assertEqual(self.api('/assignments/'+a['id'],student=True)['state'],'completed')
    def test_native_shared_work_blocks_batch_deletion_and_reports_real_result(self):
        w=self.publish();a=self.assigned(w);r=self.submit(a)
        self.api('/attempts/'+r['id']+'/review',{'publication':'published','outcome':'passed','scores':[90],'conditions':[True],'feedback':'The evidence meets the published requirements.','reason':'Publish a native shared work evaluation'})
        counts=self.f.api('/workflow').json();self.assertEqual(counts['metrics']['resultsPublished'],1)
        batch=self.f.api('/batches/'+self.batch['id']).json();deleted=self.f.api('/batches/'+batch['id'],'DELETE',{'revision':batch['revision'],'confirm_code':batch['code'],'reason':'Do not delete shared work history'});self.assertEqual(deleted.status_code,409)
    def test_malformed_templates_and_urls_return_validation_errors(self):
        self.api('/templates',{'name':'Invalid rubric','kind':'rubric','spec':{'rubric':[{'name':'Bad criterion','maxPoints':-1}]}},expected=400)
        w=self.publish();a=self.assigned(w)
        self.api('/assignments/'+a['id']+'/submit',{'version':a['version'],'requestKey':'invalid-url-check','evidence':self.evidence(deploymentUrl='http://localhost/private')},True,expected=400)
    def test_archived_unpublished_legacy_drafts_never_become_student_work(self):
        start=(datetime.utcnow()-timedelta(hours=1)).isoformat()+'Z';due=(datetime.utcnow()+timedelta(days=2)).isoformat()+'Z'
        r=self.client.post('/api/trainer/batches/'+self.batch['id']+'/assessments',headers=self.th,json={'title':'PRIVATE unpublished draft','kind':'written','objective':'Draft intended only for the trainer','instructions':'This unpublished material must never reach the student.','opens_at':start,'due_at':due,'rubric':[{'name':'Evidence','max_score':100}],'reason':'Create a private draft'});self.assertEqual(r.status_code,200,r.text)
        a=r.json();closed=self.client.post('/api/trainer/assessments/'+a['id']+'/status',headers=self.th,json={'revision':a['revision'],'status':'archived','reason':'Archive an unpublished draft'});self.assertEqual(closed.status_code,200,closed.text)
        task=self.client.post('/api/trainer/batches/'+self.batch['id']+'/tasks',headers=self.th,json={'title':'PRIVATE task draft','instructions':'This is an unpublished task with no student audience yet.','status':'draft','reason':'Save a private teaching task'}).json()
        self.client.post('/api/trainer/tasks/'+task['id']+'/status',headers=self.th,json={'revision':task['revision'],'status':'archived','reason':'Archive the private task draft'})
        self.api('/workspace');student=self.api('/workspace',student=True);self.assertEqual(student['assignments'],[]);self.assertNotIn('PRIVATE unpublished',json.dumps(student))
    def test_staff_moderation_is_private_and_blocks_grade_publication(self):
        w=self.publish();a=self.assigned(w);r=self.submit(a)
        moderation=self.api('/attempts/'+r['id']+'/moderation',{'state':'requested','note':'PRIVATE staff needs to verify source attribution.','reason':'Request a staff moderation decision'})
        self.assertNotIn('PRIVATE staff',json.dumps(self.api('/assignments/'+a['id'],student=True)))
        body={'revision':moderation['revision'],'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Evidence meets the technical requirements.','reason':'Publish after moderation is resolved'}
        self.api('/attempts/'+r['id']+'/review',body,expected=409)
        resolved=self.api('/attempts/'+r['id']+'/moderation',{'revision':moderation['revision'],'state':'resolved','note':'Attribution was checked and documented.','reason':'Current batch lead resolves the staff concern'})
        self.api('/attempts/'+r['id']+'/review',{**body,'revision':resolved['revision']})
    def test_missing_attachment_bytes_are_platform_failure_not_a_student_failure(self):
        w=self.publish(requiredEvidence=['text','file']);a=self.assigned(w)
        response=self.client.post('/api/work-v6/artifacts',headers=self.sh,data={'workId':w['id'],'assignmentId':a['id']},files={'file':('evidence.txt',b'Verified read-only command output.','text/plain')});self.assertEqual(response.status_code,200)
        art=response.json()
        from pathlib import Path
        with SessionLocal() as db:storage=db.get(models.WorkArtifact,art['id']).storage_name
        Path(os.environ['WORK_ARTIFACT_DIR'],storage).unlink()
        self.api('/assignments/'+a['id']+'/submit',{'version':a['version'],'requestKey':'storage-failure-retry','evidence':self.evidence(artifactIds=[art['id']])},True,expected=503)
        self.assertEqual(self.api('/assignments/'+a['id'],student=True)['attempts'],[])
