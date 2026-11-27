"""Trainer scope and the real prepare/deliver/review student handoff."""
import json
import uuid
import unittest
from datetime import datetime,timedelta
import test_organization_portal as orgtests
from test_management_portal import models,SessionLocal,auth

class TrainerPortalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):orgtests.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=orgtests.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
        self.trainer=self.f.invite_join('trainer');self.student=self.f.invite_join('student',self.trainer['user_id'])
        self.batch=self.f.cohort(self.trainer['user_id'],status='in_progress');self.f.enroll(self.batch,self.student)
        self.headers={'Authorization':'Bearer '+self.trainer['access_token'],'X-Organization-ID':self.f.org['id']}
        self.student_headers={'Authorization':'Bearer '+self.student['access_token']}
    def api(self,path,method='GET',body=None,headers=None):return self.client.request(method,'/api/trainer'+path,json=body,headers=headers or self.headers)
    def record(self,kind='plan',**overrides):
        data={'kind':kind,'lesson_id':'l_1_guide','title':'Teaching plan','body':'Private trainer explanation','fields':{'objective':'Understand account provisioning'},'reason':'Prepare lesson carefully',**overrides}
        return self.api('/batches/'+self.batch['id']+'/records','POST',data)
    def assessment(self,**override):
        now=datetime.utcnow();payload={'title':'Shell diagnosis','kind':'written','objective':'Diagnose service behavior','instructions':'Explain the failure and commands used to confirm the fix.','opens_at':(now-timedelta(days=1)).isoformat()+'Z','due_at':(now+timedelta(days=1)).isoformat()+'Z','rubric':[{'name':'Diagnosis','max_score':70},{'name':'Evidence','max_score':30}],'status':'published','reason':'Release practice for students',**override}
        res=self.api('/batches/'+self.batch['id']+'/assessments','POST',payload);self.assertEqual(res.status_code,200,res.text);return res.json()
    def submit(self,a,**override):return self.client.post('/api/learning-work/assessments/'+a['id']+'/submit',headers=self.student_headers,json={'text':'The service failed because its working directory was missing. Verified the path and status.',**override})
    def test_roles_tenants_assignment_and_reassignment(self):
        self.assertEqual(self.api('/batches').status_code,200)
        self.assertEqual(self.api('/batches',headers=self.student_headers).status_code,403)
        self.assertEqual(self.api('/batches',headers={**self.headers,'X-Organization-ID':str(uuid.uuid4())}).status_code,403)
        other=self.f.invite_join('trainer');other_headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.org['id']}
        self.assertEqual(self.api('/batches/'+self.batch['id'],headers=other_headers).status_code,404)
        revision=self.f.api('/batches/'+self.batch['id']).json()['revision']
        moved=self.f.api('/batches/'+self.batch['id']+'/delivery','POST',{'revision':revision,'status':'in_progress','lead_trainer_id':other['user_id'],'reason':'Transfer teaching responsibility'})
        self.assertEqual(moved.status_code,200,moved.text)
        self.assertEqual(self.api('/batches/'+self.batch['id']).status_code,404)
        self.assertEqual(self.api('/batches/'+self.batch['id'],headers=other_headers).status_code,200)
    def test_private_preparation_duplicate_conflicts_and_teaching_are_independent(self):
        plan=self.record();self.assertEqual(plan.status_code,200,plan.text)
        self.assertEqual(self.record().status_code,409)
        stale=self.record(record_id=plan.json()['id'],revision=0);self.assertEqual(stale.status_code,409)
        self.assertEqual(self.record('delivery',status='taught').status_code,200)
        data=self.client.get('/api/learning-work',headers=self.student_headers).json()
        self.assertNotIn('Private trainer explanation',json.dumps(data));self.assertNotIn('Understand account provisioning',json.dumps(data))
        from access_v3 import progress_for
        with SessionLocal() as db:self.assertEqual(progress_for(db,self.student['user_id'])['completedLessons'],[])
    def test_submission_draft_and_published_feedback_hide_private_notes(self):
        a=self.assessment();s=self.submit(a);self.assertEqual(s.status_code,200,s.text);row=s.json()
        self.assertEqual(self.submit(a).status_code,409)
        draft={'revision':row['revision'],'scores':[60,25],'feedback':'Good diagnosis, add a reproducible check.','private_notes':'Private reviewer observation','publish':False,'reason':'Rubric evaluation completed'}
        saved=self.api('/submissions/'+row['id']+'/evaluation','POST',draft);self.assertEqual(saved.status_code,200,saved.text)
        visible=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]['submissions'][0]
        self.assertEqual(visible['evaluation'],{})
        published=self.api('/submissions/'+row['id']+'/evaluation','POST',{**draft,'revision':saved.json()['revision'],'publish':True});self.assertEqual(published.status_code,200,published.text)
        self.assertEqual(self.api('/submissions/'+row['id']+'/evaluation','POST',draft).status_code,409)
        visible=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]['submissions'][0]
        self.assertEqual(visible['evaluation']['total'],85);self.assertTrue(visible['evaluation']['passed']);self.assertNotIn('privateNotes',visible['evaluation'])
    def test_repository_evidence_limits_and_drafts(self):
        a=self.assessment(kind='repository')
        self.assertEqual(self.submit(a).status_code,400)
        self.assertEqual(self.submit(a,repository_url='https://example.test/repo',commit='a'*40).status_code,200)
        draft=self.assessment(status='draft');self.assertEqual(self.submit(draft).status_code,409)
        self.assertNotIn(draft['id'],json.dumps(self.client.get('/api/learning-work',headers=self.student_headers).json()))
    def test_enrollment_and_rubric_enforced_for_student_handoff(self):
        a=self.assessment();other=self.f.invite_join('student',self.trainer['user_id'])
        res=self.client.post('/api/learning-work/assessments/'+a['id']+'/submit',headers={'Authorization':'Bearer '+other['access_token']},json={'text':'Unenrolled student evidence'});self.assertEqual(res.status_code,404)
        row=self.submit(a).json();res=self.api('/submissions/'+row['id']+'/evaluation','POST',{'revision':row['revision'],'scores':[80,20],'feedback':'Out of rubric bounds','reason':'Check rubric validation'})
        self.assertEqual(res.status_code,400)
    def test_attendance_requires_completed_owned_session_and_audits_reason(self):
        start=datetime.utcnow()-timedelta(hours=2)
        with SessionLocal() as db:db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id']).update({'created_at':start-timedelta(days=1)});db.commit()
        session=self.f.session(self.batch,self.trainer,start,start+timedelta(hours=1))
        payload={'revision':session['revision'],'reason':'Attendance checked after delivery','rows':[{'student_id':self.student['user_id'],'status':'present'}]}
        self.assertEqual(self.api('/sessions/'+session['id']+'/attendance','POST',payload).status_code,409)
        held=self.api('/sessions/'+session['id']+'/status','POST',{'revision':session['revision'],'status':'completed','reason':'Delivered the training session'});self.assertEqual(held.status_code,200,held.text)
        payload['revision']=held.json()['revision'];self.assertEqual(self.api('/sessions/'+session['id']+'/attendance','POST',payload).status_code,200)
        with SessionLocal() as db:self.assertTrue(db.query(models.OrganizationActivity).filter_by(actor_id=self.trainer['user_id'],action='attendance.corrected').first())
    def test_announcements_are_only_published_to_current_enrollees(self):
        self.record('announcement',lesson_id=None,title='Schedule update',body='Bring your lab VM',status='draft')
        self.assertEqual(self.client.get('/api/learning-work',headers=self.student_headers).json()[0]['announcements'],[])
        self.record('announcement',lesson_id=None,title='Published update',body='Bring your lab VM',status='published')
        self.assertEqual(len(self.client.get('/api/learning-work',headers=self.student_headers).json()[0]['announcements']),1)
        self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':self.student['user_id'],'status':'withdrawn','reason':'Leave this teaching batch'})
        history=self.client.get('/api/learning-work',headers=self.student_headers).json()
        self.assertEqual(history[0]['announcements'],[]);self.assertEqual(history[0]['batch']['enrollmentStatus'],'withdrawn')

    def test_deadline_and_opening_window_are_enforced(self):
        now=datetime.utcnow()
        closed=self.assessment(opens_at=(now-timedelta(days=2)).isoformat()+'Z',due_at=(now-timedelta(days=1)).isoformat()+'Z')
        self.assertEqual(self.submit(closed).status_code,409)
        late=self.assessment(opens_at=(now-timedelta(days=2)).isoformat()+'Z',due_at=(now-timedelta(days=1)).isoformat()+'Z',late_policy='accept')
        result=self.submit(late);self.assertEqual(result.status_code,200,result.text);self.assertTrue(result.json()['late'])
        future=self.assessment(opens_at=(now+timedelta(days=1)).isoformat()+'Z',due_at=(now+timedelta(days=2)).isoformat()+'Z')
        self.assertEqual(self.submit(future).status_code,409)
        a=self.assessment()
        self.assertEqual(self.submit(a,repository_url='javascript:alert(1)').status_code,400)

    def test_published_results_survive_archival_and_cannot_be_unpublished(self):
        a=self.assessment();submitted=self.submit(a).json()
        grade={'revision':submitted['revision'],'scores':[60,30],'feedback':'Verified all required evidence.','publish':True,'private_notes':'Reviewer-only notes','reason':'Publish verified evaluation'}
        result=self.api('/submissions/'+submitted['id']+'/evaluation','POST',grade);self.assertEqual(result.status_code,200,result.text)
        revert=self.api('/submissions/'+submitted['id']+'/evaluation','POST',{**grade,'revision':result.json()['revision'],'publish':False});self.assertEqual(revert.status_code,409)
        current=self.api('/batches/'+self.batch['id']).json()['assessments'][0]
        archived=self.api('/assessments/'+a['id']+'/status','POST',{'revision':current['revision'],'status':'archived','reason':'Archive finished evaluation work'});self.assertEqual(archived.status_code,200,archived.text)
        history=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]
        self.assertEqual(history['submissions'][0]['evaluation']['total'],90)
        self.assertEqual(history['assessments'][0]['status'],'archived');self.assertFalse(history['assessments'][0]['canSubmit'])
        self.assertNotIn('Reviewer-only notes',json.dumps(history))

    def test_drafts_edit_with_revision_and_archived_unpublished_work_is_private(self):
        a=self.assessment(status='draft')
        payload={'title':'Updated diagnosis','kind':a['kind'],'objective':a['objective'],'instructions':a['instructions'],'opens_at':a['opensAt'],'due_at':a['dueAt'],'rubric':a['rubric'],'status':'draft','revision':a['revision'],'reason':'Improve draft instructions'}
        changed=self.api('/assessments/'+a['id'],'PUT',payload);self.assertEqual(changed.status_code,200,changed.text)
        self.assertEqual(self.api('/assessments/'+a['id'],'PUT',payload).status_code,409)
        archived=self.api('/assessments/'+a['id']+'/status','POST',{'revision':changed.json()['revision'],'status':'archived','reason':'Discard unpublished draft'});self.assertEqual(archived.status_code,200)
        history=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]
        self.assertEqual(history['assessments'],[])

    def test_closed_batch_and_canceled_session_reject_teaching_and_new_work(self):
        a=self.assessment();draft=self.assessment(status='draft')
        start=datetime.utcnow()-timedelta(hours=2);session=self.f.session(self.batch,self.trainer,start,start+timedelta(hours=1))
        canceled=self.f.api('/sessions/'+session['id']+'/status','POST',{'revision':session['revision'],'status':'canceled','reason':'Cancel this occurrence'});self.assertEqual(canceled.status_code,200)
        self.assertEqual(self.api('/sessions/'+session['id']+'/status','POST',{'revision':canceled.json()['revision'],'status':'completed','reason':'Try delivering canceled work'}).status_code,409)
        revision=self.f.api('/batches/'+self.batch['id']).json()['revision']
        closed=self.f.api('/batches/'+self.batch['id']+'/delivery','POST',{'revision':revision,'status':'canceled','lead_trainer_id':self.trainer['user_id'],'reason':'Close this teaching batch'});self.assertEqual(closed.status_code,200,closed.text)
        self.assertEqual(self.submit(a).status_code,409)
        self.assertEqual(self.api('/assessments/'+draft['id']+'/status','POST',{'revision':draft['revision'],'status':'published','reason':'Try releasing work in closed batch'}).status_code,409)
        self.assertEqual(self.record('delivery',status='taught').status_code,409)
        available=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]['assessments'][0]
        self.assertFalse(available['canSubmit']);self.assertIn('Batch canceled',available['submissionReason'])

    def test_reassignment_preserves_delivery_without_exposing_old_private_drafts(self):
        self.record('announcement',lesson_id=None,title='Unpublished secret',body='Private preparation message',status='draft')
        delivery=self.record('delivery',status='taught').json()
        other=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.org['id']}
        revision=self.f.api('/batches/'+self.batch['id']).json()['revision']
        self.f.api('/batches/'+self.batch['id']+'/delivery','POST',{'revision':revision,'status':'in_progress','lead_trainer_id':other['user_id'],'reason':'Transfer batch responsibilities'})
        data=self.api('/batches/'+self.batch['id'],headers=headers).json()
        self.assertNotIn('Unpublished secret',json.dumps(data));self.assertTrue(data['records'][0]['canEdit'])
        updated=self.api('/batches/'+self.batch['id']+'/records','POST',{'kind':'delivery','record_id':delivery['id'],'revision':delivery['revision'],'lesson_id':'l_1_guide','title':'Delivery review','status':'draft','reason':'New trainer will reteach this lesson'},headers=headers)
        self.assertEqual(updated.status_code,200,updated.text)

    def test_record_bindings_and_followup_states_are_validated(self):
        record=self.record().json()
        self.assertEqual(self.record(record_id=record['id'],revision=record['revision'],lesson_id='l_2_guide').status_code,400)
        self.assertEqual(self.record('followup',student_id=self.student['user_id'],status='published').status_code,400)
        self.assertEqual(self.record('followup',student_id=self.student['user_id'],status='resolved',fields={'plannedAction':'Review permissions'}).status_code,400)

    def test_workspace_returns_actual_scoped_records_and_no_unrelated_learners(self):
        stranger=self.f.invite_join('student',self.trainer['user_id'])
        rows=self.api('/workspace').json()
        self.assertEqual(len(rows['students']),1);self.assertEqual(rows['students'][0]['id'],self.student['user_id'])
        self.assertNotIn(stranger['user_id'],json.dumps(rows));self.assertEqual(rows['courses'][0]['batchId'],self.batch['id'])
        self.assertEqual(rows['students'][0]['attendance']['percentage'],None)
        self.assertEqual(rows['students'][0]['needsFollowup'],False)

    def test_assessment_retry_does_not_create_duplicate_release(self):
        key=str(uuid.uuid4());a=self.assessment(request_key=key)
        with SessionLocal() as db:raw=json.loads(db.get(models.TrainerAssessment,a['id']).spec)
        payload={'request_key':key,'title':a['title'],'kind':a['kind'],'objective':a['objective'],'instructions':a['instructions'],'opens_at':a['opensAt'],'due_at':a['dueAt'],'rubric':a['rubric'],'status':'published','reason':'Retry the same assessment request'}
        retry=self.api('/batches/'+self.batch['id']+'/assessments','POST',payload)
        self.assertEqual(retry.status_code,200,retry.text);self.assertEqual(retry.json()['id'],a['id'])
        self.assertEqual(self.api('/batches/'+self.batch['id']+'/assessments','POST',{**payload,'title':'Different assessment'}).status_code,409)
        self.assertEqual(len(self.api('/batches/'+self.batch['id']).json()['assessments']),1)


    def test_withdrawn_learners_keep_their_published_results_but_cannot_submit(self):
        a=self.assessment();row=self.submit(a).json()
        grade=self.api('/submissions/'+row['id']+'/evaluation','POST',{'revision':row['revision'],'scores':[70,30],'feedback':'Complete and verified evidence.','publish':True,'reason':'Publish final review'})
        self.assertEqual(grade.status_code,200,grade.text)
        self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':self.student['user_id'],'status':'withdrawn','reason':'End this batch enrollment'})
        history=self.client.get('/api/learning-work',headers=self.student_headers).json()[0]
        self.assertEqual(history['submissions'][0]['evaluation']['total'],100)
        self.assertFalse(history['assessments'][0]['canSubmit'])
        self.assertEqual(self.submit(a).status_code,404)

    def test_restored_secondary_membership_does_not_revive_a_revoked_student_token(self):
        import time
        second=self.f.fixture.org()['organization']
        with SessionLocal() as db:
            membership=models.OrganizationMembership(id=str(uuid.uuid4()),organization_id=second['id'],user_id=self.student['user_id'],role='student',enabled=True,is_primary=False);db.add(membership);db.flush()
            db.add(models.OrganizationMembershipRevocation(membership_id=membership.id,revoked_at=time.time()+10))
            original=db.get(models.OrganizationBatch,self.batch['id'])
            bid=str(uuid.uuid4());batch=models.OrganizationBatch(id=bid,organization_id=second['id'],code='SECOND',name='Other tenant batch',course_id=original.course_id,curriculum_snapshot=original.curriculum_snapshot,lead_trainer_id=self.trainer['user_id'],starts_at=original.starts_at,ends_at=original.ends_at,timezone='UTC',capacity=10,mode='live_online',status='in_progress',revision=1);db.add(batch);db.flush()
            db.add(models.OrganizationBatchEnrollment(id=str(uuid.uuid4()),organization_id=second['id'],batch_id=bid,student_id=self.student['user_id'],status='enrolled'))
            aid=str(uuid.uuid4());now=datetime.utcnow();spec={'kind':'written','objective':'Test evidence','instructions':'Explain verification evidence.','opensAt':(now-timedelta(days=1)).isoformat()+'Z','dueAt':(now+timedelta(days=1)).isoformat()+'Z','attemptLimit':1,'latePolicy':'reject','passingScore':70,'rubric':[{'name':'Evidence','max_score':100}]}
            db.add(models.TrainerAssessment(id=aid,organization_id=second['id'],batch_id=bid,created_by=self.trainer['user_id'],title='Other tenant assessment',spec=json.dumps(spec),status='published',revision=1));db.commit()
        response=self.client.post('/api/learning-work/assessments/'+aid+'/submit',headers=self.student_headers,json={'text':'Try submitting through a token revoked for this membership.'})
        self.assertEqual(response.status_code,404,response.text)
        self.assertNotIn('Other tenant assessment',json.dumps(self.client.get('/api/learning-work',headers=self.student_headers).json()))

    def test_replacement_reviewer_does_not_receive_former_reviewers_private_notes(self):
        a=self.assessment();row=self.submit(a).json()
        grade=self.api('/submissions/'+row['id']+'/evaluation','POST',{'revision':row['revision'],'scores':[60,20],'feedback':'Good public explanation.','private_notes':'Only the former reviewer may read this','publish':True,'reason':'Record verified assessment results'})
        self.assertEqual(grade.status_code,200)
        other=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.org['id']}
        revision=self.f.api('/batches/'+self.batch['id']).json()['revision']
        self.f.api('/batches/'+self.batch['id']+'/delivery','POST',{'revision':revision,'status':'in_progress','lead_trainer_id':other['user_id'],'reason':'Transfer teaching responsibilities'})
        detail=self.api('/batches/'+self.batch['id'],headers=headers).json()
        self.assertIn('Good public explanation',json.dumps(detail));self.assertNotIn('Only the former reviewer',json.dumps(detail))

    def test_all_twenty_platform_tracks_are_available_to_enabled_trainers(self):
        from organization_portal import CATALOG
        result=self.api('/curriculum');self.assertEqual(result.status_code,200,result.text);data=result.json()
        self.assertEqual(data['totals']['courses'],20)
        self.assertEqual({course['id'] for course in data['courses']},{course['id'] for course in CATALOG})
        self.assertEqual(data['totals']['modules'],sum(len(course['modules']) for course in CATALOG))
        self.assertEqual(data['totals']['lessons'],sum(len(m['lessons']) for c in CATALOG for m in c['modules']))
        linux=next(c for c in data['courses'] if c['id']=='c1');self.assertEqual(linux['assignedBatches'][0]['id'],self.batch['id'])
        other=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.org['id']}
        catalog=self.api('/curriculum',headers=headers).json()
        self.assertEqual(len(catalog['courses']),20);self.assertTrue(all(not c['assignedBatches'] for c in catalog['courses']))
        self.assertEqual(self.api('/curriculum',headers=self.student_headers).status_code,403)
        pinned=self.api('/batches/'+self.batch['id']).json()['curriculum']
        self.assertEqual(pinned['id'],'c1');self.assertEqual(pinned['modules'],next(c['modules'] for c in CATALOG if c['id']=='c1'))

    def test_multi_course_batch_teaching_links_and_progress_include_each_selected_course(self):
        from organization_portal import CATALOG
        payload={'name':'Linux and Networking','code':uuid.uuid4().hex[:12],'course_ids':['c1','c2'],'lead_trainer_id':self.trainer['user_id'],'starts_at':'2020-01-01','ends_at':'2030-01-01','timezone':'UTC','capacity':10,'mode':'live_online'}
        result=self.f.api('/batches','POST',payload);self.assertEqual(result.status_code,200,result.text);batch=result.json()
        opened=self.f.api('/batches/'+batch['id']+'/delivery','POST',{'revision':batch['revision'],'status':'enrollment_open','lead_trainer_id':self.trainer['user_id'],'reason':'Open combined learning batch'});self.assertEqual(opened.status_code,200,opened.text)
        self.f.enroll(batch,self.student)
        selected=[c for c in CATALOG if c['id'] in ('c1','c2')];ids=[c['modules'][0]['lessons'][0]['id'] for c in selected]
        update=self.client.post('/api/students/'+self.student['user_id']+'/progress',headers=self.student_headers,json={'completedLessons':ids});self.assertEqual(update.status_code,200,update.text)
        view=self.api('/batches/'+batch['id']).json()
        self.assertEqual(view['courseIds'],['c1','c2']);self.assertEqual(view['students'][0]['progress']['done'],2)
        self.assertEqual(view['students'][0]['progress']['total'],sum(len(m['lessons']) for c in selected for m in c['modules']))
        networking=next(m for m in view['curriculum']['modules'] if m['courseId']=='c2')
        plan=self.api('/batches/'+batch['id']+'/records','POST',{'kind':'plan','lesson_id':networking['lessons'][0]['id'],'title':'Network preparation','status':'draft','reason':'Prepare selected networking material'})
        self.assertEqual(plan.status_code,200,plan.text)
        catalog=self.api('/curriculum').json()['courses'];network_course=next(c for c in catalog if c['id']=='c2')
        self.assertIn(batch['id'],[b['id'] for b in network_course['assignedBatches']])

    def test_five_main_courses_preserve_devops_tracks_and_batch_requirements(self):
        result=self.client.get('/api/course-catalog',headers=self.student_headers)
        self.assertEqual(result.status_code,200,result.text)
        catalog=result.json()
        self.assertEqual([c['title'] for c in catalog['mainCourses']],['DevOps','Cloud','System Design','SRE','AI'])
        tracks=catalog['tracks'];self.assertEqual(len(tracks),20)
        self.assertEqual(catalog['mainCourses'][0]['trackIds'],[c['id'] for c in tracks])
        self.assertTrue(all(c['parentCourseId']=='devops' for c in tracks))
        self.assertTrue(all(c['status']=='planned' and c['trackIds']==[] for c in catalog['mainCourses'][1:]))
        trainer=self.client.get('/api/trainer/curriculum',headers=self.headers).json()
        self.assertEqual(trainer['totals']['mainCourses'],5)
        self.assertEqual(trainer['totals']['tracks'],20)
        self.assertEqual(self.client.get('/api/course-catalog').status_code,401)

    def test_official_certification_module_covers_twenty_tracks_and_preserves_learning(self):
        response=self.client.get('/api/certifications',headers=self.student_headers)
        self.assertEqual(response.status_code,200,response.text)
        guide=response.json();self.assertEqual(guide['parentCourseId'],'devops')
        self.assertEqual([s['trackId'] for s in guide['sections']],['c'+str(i) for i in range(1,21)])
        certs={c['id']:c for c in guide['certifications']}
        self.assertEqual(len(certs),len(guide['certifications']))
        for section in guide['sections']:
            self.assertTrue(section['practice'])
            for cid in section['credentialIds']:
                self.assertTrue(certs[cid]['syllabusUrl'].startswith('https://'))
                self.assertTrue(certs[cid]['domains'])
        self.assertEqual(self.client.get('/api/certifications').status_code,401)
        self.assertEqual(self.api('/batches/'+self.batch['id']).json()['courseId'],'c1')
