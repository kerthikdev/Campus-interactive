"""Untrusted AI drafts cannot supply identities, recipients, commands or timestamps."""
from datetime import date
from typing import Literal,Optional
from pydantic import BaseModel,ConfigDict,Field,StrictInt
from work_v6 import Criterion,Milestone
class Text(BaseModel):
 model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
class PlanSettings(Text):
 firstDate:date
 startTime:str=Field(default='18:00',pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
 durationMinutes:int=Field(default=60,ge=15,le=240)
 weekdays:list[StrictInt]=Field(default_factory=lambda:list(range(7)),min_length=1,max_length=7)
 blockedDates:list[date]=Field(default_factory=list,max_length=100)
 meetingDetails:str=Field(default='',max_length=1000)
 difficulty:Literal['beginner','intermediate','advanced']='beginner'
class PlanClass(Text):
 lessonId:str=Field(min_length=1,max_length=160)
 title:str=Field(min_length=2,max_length=200)
 objectives:str=Field(min_length=5,max_length=4000)
 agenda:str=Field(default='',max_length=12000)
class PlanWork(Text):
 kind:Literal['task','assignment','project']
 lessonId:str=Field(min_length=1,max_length=160)
 title:str=Field(min_length=2,max_length=200)
 objectives:str=Field(min_length=5,max_length=4000)
 instructions:str=Field(min_length=10,max_length=12000)
 deliverables:list[str]=Field(min_length=1,max_length=12)
 acceptance:list[str]=Field(min_length=1,max_length=12)
 effortMinutes:int=Field(default=30,ge=5,le=2400)
 afterClass:Optional[StrictInt]=Field(default=None,ge=0,le=11)
 dueHours:int=Field(default=48,ge=1,le=720)
 rubric:list[Criterion]=Field(default_factory=list,max_length=12)
 milestones:list[Milestone]=Field(default_factory=list,max_length=12)
 privateGuide:str=Field(default='',max_length=8000)
class PlanDraft(Text):
 title:str=Field(min_length=2,max_length=200)
 classes:list[PlanClass]=Field(default_factory=list,max_length=12)
 activities:list[PlanWork]=Field(default_factory=list,max_length=24)
class PlanInput(Text):
 batchId:str=Field(min_length=1,max_length=80)
 request:str=Field(default='',max_length=4000)
 settings:PlanSettings
 draft:PlanDraft
 revision:Optional[int]=Field(default=None,ge=1)
class Revision(Text):
 revision:int=Field(ge=1)
class Sources(Text):
 lessonIds:list[str]=Field(min_length=1,max_length=8)
